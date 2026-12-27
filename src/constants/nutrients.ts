import type { Nutrition } from '../types';

export type TrackedNutrientKey = Exclude<
    keyof Nutrition,
    'calories' | 'monounsaturatedFat' | 'polyunsaturatedFat'
>;

export type NutrientCategory = 'core' | 'minerals' | 'vitamins';
export type UpperLimitMode = 'strict' | 'advisory';

export interface NutrientMeta {
    key: TrackedNutrientKey;
    label: string;
    unit: string;
    category: NutrientCategory;
    upperLimit: UpperLimitMode;
    note?: string;
    defaultTarget: { min: number; max: number };
}

/**
 * Official 2000 kcal adult reference targets:
 * - Macros: National Academies (IOM) AMDRs & Dietary Guidelines for Americans (DGA)
 * - Micros: FDA Daily Values (DV) / IOM RDA or AI as min; IOM UL, CDRR, or practical food ceiling as max
 *
 * `upperLimit: 'advisory'` marks water-soluble vitamins and nutrients with no established
 * food toxicity UL so exceeding `max` from whole foods is shown as abundant rather than alarming red.
 */
export const TRACKED_NUTRIENTS: readonly NutrientMeta[] = [
    // Core macros, lipids, fiber & salt (always visible)
    { key: 'protein', label: 'Protein', unit: 'g', category: 'core', upperLimit: 'strict', defaultTarget: { min: 50, max: 175 } },
    { key: 'carbs', label: 'Carbs', unit: 'g', category: 'core', upperLimit: 'strict', defaultTarget: { min: 225, max: 325 } },
    { key: 'sugar', label: 'Sugar', unit: 'g', category: 'core', upperLimit: 'strict', defaultTarget: { min: 0, max: 50 } },
    { key: 'fat', label: 'Fat', unit: 'g', category: 'core', upperLimit: 'strict', defaultTarget: { min: 44, max: 78 } },
    { key: 'saturatedFat', label: 'Sat. Fat', unit: 'g', category: 'core', upperLimit: 'strict', defaultTarget: { min: 0, max: 20 } },
    { key: 'fiber', label: 'Fiber', unit: 'g', category: 'core', upperLimit: 'advisory', note: 'No established upper limit', defaultTarget: { min: 28, max: 50 } },
    { key: 'sodium', label: 'Sodium (Salt)', unit: 'mg', category: 'core', upperLimit: 'strict', defaultTarget: { min: 0, max: 2300 } },
    { key: 'cholesterol', label: 'Cholesterol', unit: 'mg', category: 'core', upperLimit: 'strict', defaultTarget: { min: 0, max: 300 } },

    // Minerals (collapsible)
    { key: 'potassium', label: 'Potassium', unit: 'mg', category: 'minerals', upperLimit: 'advisory', note: 'No established food UL for healthy kidneys', defaultTarget: { min: 3400, max: 4700 } },
    { key: 'calcium', label: 'Calcium', unit: 'mg', category: 'minerals', upperLimit: 'strict', defaultTarget: { min: 1000, max: 2500 } },
    { key: 'iron', label: 'Iron', unit: 'mg', category: 'minerals', upperLimit: 'strict', defaultTarget: { min: 18, max: 45 } },
    { key: 'magnesium', label: 'Magnesium', unit: 'mg', category: 'minerals', upperLimit: 'advisory', note: '350mg UL applies to supplements only', defaultTarget: { min: 420, max: 1200 } },
    { key: 'phosphorus', label: 'Phosphorus', unit: 'mg', category: 'minerals', upperLimit: 'strict', defaultTarget: { min: 700, max: 4000 } },
    { key: 'zinc', label: 'Zinc', unit: 'mg', category: 'minerals', upperLimit: 'strict', defaultTarget: { min: 11, max: 40 } },
    { key: 'copper', label: 'Copper', unit: 'mg', category: 'minerals', upperLimit: 'strict', defaultTarget: { min: 0.9, max: 10 } },
    { key: 'selenium', label: 'Selenium', unit: 'µg', category: 'minerals', upperLimit: 'strict', defaultTarget: { min: 55, max: 400 } },

    // Vitamins (collapsible)
    { key: 'vitaminA', label: 'Vitamin A', unit: 'µg', category: 'vitamins', upperLimit: 'strict', note: 'UL applies primarily to preformed retinol', defaultTarget: { min: 900, max: 3000 } },
    { key: 'vitaminC', label: 'Vitamin C', unit: 'mg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; excess is excreted', defaultTarget: { min: 90, max: 2000 } },
    { key: 'vitaminD', label: 'Vitamin D', unit: 'µg', category: 'vitamins', upperLimit: 'strict', defaultTarget: { min: 15, max: 100 } },
    { key: 'vitaminE', label: 'Vitamin E', unit: 'mg', category: 'vitamins', upperLimit: 'strict', defaultTarget: { min: 15, max: 1000 } },
    { key: 'vitaminK', label: 'Vitamin K', unit: 'µg', category: 'vitamins', upperLimit: 'advisory', note: 'No established upper limit', defaultTarget: { min: 120, max: 1000 } },
    { key: 'thiamin', label: 'Thiamin (B1)', unit: 'mg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; no established UL', defaultTarget: { min: 1.2, max: 10 } },
    { key: 'riboflavin', label: 'Riboflavin (B2)', unit: 'mg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; no established UL', defaultTarget: { min: 1.3, max: 10 } },
    { key: 'niacin', label: 'Niacin (B3)', unit: 'mg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; UL applies to supplements only', defaultTarget: { min: 16, max: 100 } },
    { key: 'vitaminB6', label: 'Vitamin B6', unit: 'mg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; food excess is excreted', defaultTarget: { min: 1.7, max: 100 } },
    { key: 'folate', label: 'Folate (B9)', unit: 'µg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; UL applies to synthetic folic acid only', defaultTarget: { min: 400, max: 1000 } },
    { key: 'vitaminB12', label: 'Vitamin B12', unit: 'µg', category: 'vitamins', upperLimit: 'advisory', note: 'Water-soluble; no established UL', defaultTarget: { min: 2.4, max: 25 } },
    { key: 'choline', label: 'Choline', unit: 'mg', category: 'vitamins', upperLimit: 'strict', defaultTarget: { min: 550, max: 3500 } },
] as const;

export function createDefaultTargets(): Record<TrackedNutrientKey, { min: number; max: number }> {
    const entries = TRACKED_NUTRIENTS.map((n) => [n.key, { ...n.defaultTarget }]);
    return Object.fromEntries(entries) as Record<TrackedNutrientKey, { min: number; max: number }>;
}
