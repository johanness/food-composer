import type { Food } from '../types';
import {
    createDefaultTargets,
    TRACKED_NUTRIENTS,
    type TrackedNutrientKey,
} from '../constants/nutrients';

export const DEFAULT_TARGET_KCAL = 2000;

export type NutrientTargets = Record<TrackedNutrientKey, { min: number; max: number }>;

export interface UrlStateInput {
    foodIds: readonly string[];
    targetKcal: number;
    targets?: NutrientTargets;
}

export interface DecodedUrlState {
    foods: Food[];
    targetKcal: number;
    targets: NutrientTargets;
}

const NUTRIENT_URL_CODES: Record<TrackedNutrientKey, string> = {
    protein: 'pr',
    carbs: 'cb',
    fat: 'fa',
    fiber: 'fi',
    sugar: 'su',
    saturatedFat: 'sf',
    cholesterol: 'ch',
    sodium: 'na',
    potassium: 'po',
    calcium: 'ca',
    iron: 'fe',
    magnesium: 'mg',
    phosphorus: 'ph',
    zinc: 'zn',
    copper: 'cu',
    selenium: 'se',
    vitaminA: 'va',
    vitaminC: 'vc',
    vitaminD: 'vd',
    vitaminE: 've',
    vitaminK: 'vk',
    thiamin: 'b1',
    riboflavin: 'b2',
    niacin: 'b3',
    vitaminB6: 'b6',
    folate: 'b9',
    vitaminB12: 'b12',
    choline: 'cl',
};

const CODE_TO_NUTRIENT: Record<string, TrackedNutrientKey> = Object.fromEntries(
    Object.entries(NUTRIENT_URL_CODES).map(([key, code]) => [code, key as TrackedNutrientKey])
);

const DEFAULT_TARGETS = createDefaultTargets();

/**
 * Encodes a numeric food ID in compact base36 (e.g. "2706337" -> "1m05t"),
 * falling back to an underscore-prefixed URI-encoded string for non-numeric IDs.
 */
export function encodeFoodId(id: string): string {
    if (/^\d+$/.test(id)) {
        const num = Number(id);
        if (Number.isSafeInteger(num)) {
            return num.toString(36);
        }
    }
    return `_${encodeURIComponent(id)}`;
}

/**
 * Decodes a single food ID token produced by `encodeFoodId`.
 */
export function decodeFoodId(token: string): string | null {
    if (!token) return null;
    if (token.startsWith('_')) {
        try {
            return decodeURIComponent(token.slice(1));
        } catch {
            return null;
        }
    }
    if (!/^[0-9a-z]+$/i.test(token)) {
        return null;
    }
    const num = parseInt(token, 36);
    if (!Number.isSafeInteger(num) || num < 0) {
        return null;
    }
    return String(num);
}

export function encodeFoodIds(ids: readonly string[]): string {
    return ids.map(encodeFoodId).join('.');
}

export function decodeFoodIds(param: string): string[] {
    if (!param.trim()) return [];
    const seen = new Set<string>();
    const ids: string[] = [];

    for (const token of param.split('.')) {
        const id = decodeFoodId(token);
        if (id !== null && !seen.has(id)) {
            seen.add(id);
            ids.push(id);
        }
    }
    return ids;
}

export function encodeTargetsDiff(targets: NutrientTargets): string {
    const diffs: string[] = [];
    for (const { key } of TRACKED_NUTRIENTS) {
        const current = targets[key];
        const def = DEFAULT_TARGETS[key];
        if (!current) continue;

        const { min, max } = current;
        if (
            typeof min !== 'number' ||
            typeof max !== 'number' ||
            !Number.isFinite(min) ||
            !Number.isFinite(max) ||
            min < 0 ||
            max < 0
        ) {
            continue;
        }

        if (min !== def.min || max !== def.max) {
            diffs.push(`${NUTRIENT_URL_CODES[key]}-${min}-${max}`);
        }
    }
    return diffs.join('.');
}

export function decodeTargetsDiff(param: string): Partial<NutrientTargets> {
    if (!param.trim()) return {};
    const overrides: Partial<NutrientTargets> = {};

    for (const entry of param.split('.')) {
        const match = /^([a-z0-9]+)-(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/i.exec(entry);
        if (!match) continue;

        const [, code, minStr, maxStr] = match;
        const key = CODE_TO_NUTRIENT[code.toLowerCase()];
        if (!key) continue;

        const min = Number(minStr);
        const max = Number(maxStr);
        if (Number.isFinite(min) && Number.isFinite(max)) {
            overrides[key] = { min, max };
        }
    }
    return overrides;
}

/**
 * Updates `f`, `k`, and `g` query parameters while preserving unrelated params
 * and omitting defaults so the resulting URL stays as short as possible.
 */
export function applyUrlSearchParams(currentSearch: string, state: UrlStateInput): string {
    const params = new URLSearchParams(currentSearch);

    if (state.foodIds.length > 0) {
        params.set('f', encodeFoodIds(state.foodIds));
    } else {
        params.delete('f');
    }

    if (
        Number.isFinite(state.targetKcal) &&
        state.targetKcal > 0 &&
        state.targetKcal !== DEFAULT_TARGET_KCAL
    ) {
        params.set('k', String(state.targetKcal));
    } else {
        params.delete('k');
    }

    const targetsDiff = state.targets ? encodeTargetsDiff(state.targets) : '';
    if (targetsDiff) {
        params.set('g', targetsDiff);
    } else {
        params.delete('g');
    }

    return params.toString();
}

export function parseUrlSearchParams(
    search: string,
    resolveFood: (id: string) => Food | undefined
): DecodedUrlState {
    const params = new URLSearchParams(search);

    const foods: Food[] = [];
    const foodsParam = params.get('f');
    if (foodsParam) {
        for (const id of decodeFoodIds(foodsParam)) {
            const food = resolveFood(id);
            if (food) {
                foods.push(food);
            }
        }
    }

    let targetKcal = DEFAULT_TARGET_KCAL;
    const kcalParam = params.get('k');
    if (kcalParam) {
        const parsed = Number(kcalParam);
        if (Number.isFinite(parsed) && parsed > 0) {
            targetKcal = parsed;
        }
    }

    const targets = createDefaultTargets();
    const goalsParam = params.get('g');
    if (goalsParam) {
        const overrides = decodeTargetsDiff(goalsParam);
        for (const [key, range] of Object.entries(overrides)) {
            if (range) {
                targets[key as TrackedNutrientKey] = range;
            }
        }
    }

    return { foods, targetKcal, targets };
}

export function buildShareUrl(href: string, state: UrlStateInput): string {
    const url = new URL(href);
    const nextSearch = applyUrlSearchParams(url.search, state);
    url.search = nextSearch ? `?${nextSearch}` : '';
    return url.toString();
}
