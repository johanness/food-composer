import Fuse from 'fuse.js';
import foodsData from '../data/foods.json';
import type { Food } from '../types';

export type SearchSortMode = 'relevance' | 'protein' | 'calories-asc' | 'calories-desc';

export interface SearchOptions {
    group?: string;
    sort?: SearchSortMode;
}

interface IndexedFood {
    food: Food;
    nameLower: string;
    primarySegment: string;
    aliasesLower: string[];
    groupLower: string;
    searchText: string;
    isRaw: boolean;
    isSimplePrep: boolean;
    isComposite: boolean;
}

const SIMPLE_PREP_PATTERN = /\b(raw|plain|boiled or poached|steamed|cooked)\b/i;
const COMPOSITE_PATTERN =
    /\b(with|excluding|including|from restaurant|from fast food|frozen meal|casserole|sandwich|pizza|burrito|taco|salad|soup|stew|sauce|gravy|dressing|dip|curry|fritter|cake|cookie|pie|bread|muffin|croquette|nugget|patty|chips?|cider|juice|shake|smoothie|candied|sweetened|flavored|chocolate|malted|condensed|evaporated)\b/i;
const COMPOSITE_GROUP_PATTERN = /\b(mixed dishes|soups|dips|snacks|candy|pastries|cookies|cakes|sandwiches|pizza|burgers)\b/i;

// Cast the JSON to Food[] since JSON import types can be loose
const allFoods: Food[] = foodsData as Food[];
const foodsById = new Map<string, Food>(allFoods.map((food) => [food.id, food]));

const allGroups: string[] = Array.from(
    new Set(allFoods.map((food) => food.group).filter((group): group is string => Boolean(group)))
).sort((a, b) => a.localeCompare(b));

const indexedFoods: IndexedFood[] = allFoods.map((food) => {
    const nameLower = food.name.toLowerCase();
    const primarySegment = nameLower.split(',')[0].trim();
    const aliasesLower = (food.aliases ?? []).map((alias) => alias.toLowerCase());
    const groupLower = (food.group ?? '').toLowerCase();
    const isComposite =
        COMPOSITE_PATTERN.test(nameLower) || COMPOSITE_GROUP_PATTERN.test(groupLower);

    return {
        food,
        nameLower,
        primarySegment,
        aliasesLower,
        groupLower,
        searchText: [nameLower, ...aliasesLower, groupLower].filter(Boolean).join(' '),
        isRaw: /\braw\b/.test(nameLower),
        isSimplePrep:
            !isComposite &&
            SIMPLE_PREP_PATTERN.test(nameLower) &&
            !/\b(with|excluding|including)\b/.test(nameLower),
        isComposite,
    };
});

const indexedById = new Map<string, IndexedFood>(
    indexedFoods.map((entry) => [entry.food.id, entry])
);

const fuse = new Fuse(allFoods, {
    keys: [
        { name: 'name', weight: 3 },
        { name: 'aliases', weight: 2 },
        { name: 'group', weight: 0.5 },
    ],
    threshold: 0.4,
    distance: 100,
    includeScore: true,
});

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreEntry(
    entry: IndexedFood,
    normalizedQuery: string,
    tokens: readonly string[],
    tokenWordPatterns: readonly RegExp[],
    queryRequestsComposite: boolean
): number {
    let score = 0;

    if (entry.nameLower === normalizedQuery) {
        score += 1000;
    } else if (entry.aliasesLower.some((alias) => alias === normalizedQuery)) {
        score += 850;
    } else if (entry.primarySegment === normalizedQuery) {
        score += 750;
    } else if (
        tokens.length > 1 &&
        entry.aliasesLower.some((alias) => alias.length >= 4 && normalizedQuery.includes(alias))
    ) {
        score += 220;
    }

    if (entry.nameLower.startsWith(normalizedQuery)) {
        score += 240;
    } else if (entry.aliasesLower.some((alias) => alias.startsWith(normalizedQuery))) {
        score += 180;
    }

    let nameTokenHits = 0;
    let aliasTokenHits = 0;
    let primaryHits = 0;
    let wholeWordNameHits = 0;

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        const wordPattern = tokenWordPatterns[i];
        if (entry.nameLower.includes(token)) {
            nameTokenHits++;
            if (wordPattern.test(entry.nameLower)) {
                wholeWordNameHits++;
            }
            if (entry.primarySegment.includes(token)) {
                primaryHits++;
            }
        } else if (entry.aliasesLower.some((alias) => alias.includes(token))) {
            aliasTokenHits++;
        }
    }

    score += wholeWordNameHits * 140;
    score += primaryHits * 80;

    if (nameTokenHits === tokens.length) {
        score += 200;
    } else if (nameTokenHits + aliasTokenHits === tokens.length) {
        score += 110;
    }

    if (!queryRequestsComposite) {
        if (entry.isRaw) {
            score += 65;
        } else if (entry.isSimplePrep) {
            score += 40;
        }
        if (entry.isComposite) {
            score -= 45;
        }
    }

    score -= Math.min(entry.nameLower.length, 80) * 0.25;
    return score;
}

function applySort(foods: Food[], sort: SearchSortMode): Food[] {
    if (sort === 'relevance') {
        return foods;
    }

    const sorted = [...foods];
    if (sort === 'protein') {
        sorted.sort((a, b) => b.nutrition.protein - a.nutrition.protein);
    } else if (sort === 'calories-asc') {
        sorted.sort((a, b) => a.nutrition.calories - b.nutrition.calories);
    } else if (sort === 'calories-desc') {
        sorted.sort((a, b) => b.nutrition.calories - a.nutrition.calories);
    }
    return sorted;
}

export function searchFoods(query: string, options: SearchOptions = {}): Food[] {
    const normalizedQuery = query.trim().toLowerCase();
    const { group, sort = 'relevance' } = options;

    if (!normalizedQuery) {
        const base = group ? allFoods.filter((food) => food.group === group) : allFoods;
        return applySort(base, sort);
    }

    const tokens = normalizedQuery.split(/[\s,]+/).filter(Boolean);
    const tokenWordPatterns = tokens.map((token) => new RegExp(`\\b${escapeRegExp(token)}\\b`));
    const queryRequestsComposite = COMPOSITE_PATTERN.test(normalizedQuery);

    const pool = group
        ? indexedFoods.filter((entry) => entry.food.group === group)
        : indexedFoods;

    const exactMatches: Array<{ food: Food; score: number }> = [];
    const matchedIds = new Set<string>();

    for (const entry of pool) {
        if (tokens.every((token) => entry.searchText.includes(token))) {
            matchedIds.add(entry.food.id);
            exactMatches.push({
                food: entry.food,
                score: scoreEntry(entry, normalizedQuery, tokens, tokenWordPatterns, queryRequestsComposite),
            });
        }
    }

    exactMatches.sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name));
    const results = exactMatches.map((m) => m.food);

    // Fall back to Fuse fuzzy matching when exact token matches are scarce (typos/abbreviations)
    if (results.length < 20) {
        const fuzzyHits = fuse.search(normalizedQuery);
        for (const hit of fuzzyHits) {
            if (matchedIds.has(hit.item.id)) continue;
            if (group && hit.item.group !== group) continue;
            const entry = indexedById.get(hit.item.id);
            if (!entry) continue;
            matchedIds.add(hit.item.id);
            results.push(hit.item);
            if (results.length >= 100) break;
        }
    }

    return applySort(results, sort);
}

export function getMatchedAliases(food: Food, query: string): string[] {
    if (!food.aliases || food.aliases.length === 0) return [];
    const tokens = query.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
    if (tokens.length === 0) return food.aliases.slice(0, 3);
    const matched = food.aliases.filter((alias) => {
        const lower = alias.toLowerCase();
        return tokens.some((token) => lower.includes(token));
    });
    return matched.length > 0 ? matched.slice(0, 3) : food.aliases.slice(0, 2);
}

export function getFoodGroups(): string[] {
    return allGroups;
}

export function getAllFoods(): Food[] {
    return allFoods;
}

export function getFoodById(id: string): Food | undefined {
    return foodsById.get(id);
}
