import type { Nutrition } from '../types';

export type TrackedNutrientKey = Exclude<
    keyof Nutrition,
    'calories' | 'monounsaturatedFat' | 'polyunsaturatedFat'
>;

export interface NutrientMeta {
    key: TrackedNutrientKey;
    label: string;
    unit: string;
    defaultTarget: { min: number; max: number };
}

/**
 * Official 2000 kcal adult reference targets:
 * - Macros: National Academies (IOM) AMDRs & Dietary Guidelines for Americans (DGA)
 * - Micros: FDA Daily Values (DV) / IOM RDA or AI as min; IOM UL, CDRR, or practical food ceiling as max
 */
export const TRACKED_NUTRIENTS: readonly NutrientMeta[] = [
    // Macros & lipids
    { key: 'protein', label: 'Protein', unit: 'g', defaultTarget: { min: 50, max: 175 } },
    { key: 'carbs', label: 'Carbs', unit: 'g', defaultTarget: { min: 225, max: 325 } },
    { key: 'fat', label: 'Fat', unit: 'g', defaultTarget: { min: 44, max: 78 } },
    { key: 'fiber', label: 'Fiber', unit: 'g', defaultTarget: { min: 28, max: 50 } },
    { key: 'sugar', label: 'Sugar', unit: 'g', defaultTarget: { min: 0, max: 50 } },
    { key: 'saturatedFat', label: 'Sat. Fat', unit: 'g', defaultTarget: { min: 0, max: 20 } },
    { key: 'cholesterol', label: 'Cholesterol', unit: 'mg', defaultTarget: { min: 0, max: 300 } },

    // Minerals
    { key: 'sodium', label: 'Sodium', unit: 'mg', defaultTarget: { min: 0, max: 2300 } },
    { key: 'potassium', label: 'Potassium', unit: 'mg', defaultTarget: { min: 3400, max: 4700 } },
    { key: 'calcium', label: 'Calcium', unit: 'mg', defaultTarget: { min: 1000, max: 2500 } },
    { key: 'iron', label: 'Iron', unit: 'mg', defaultTarget: { min: 18, max: 45 } },
    { key: 'magnesium', label: 'Magnesium', unit: 'mg', defaultTarget: { min: 420, max: 1200 } }, // 350mg UL is supplements-only
    { key: 'phosphorus', label: 'Phosphorus', unit: 'mg', defaultTarget: { min: 700, max: 4000 } },
    { key: 'zinc', label: 'Zinc', unit: 'mg', defaultTarget: { min: 11, max: 40 } },
    { key: 'copper', label: 'Copper', unit: 'mg', defaultTarget: { min: 0.9, max: 10 } },
    { key: 'selenium', label: 'Selenium', unit: 'µg', defaultTarget: { min: 55, max: 400 } },

    // Vitamins
    { key: 'vitaminA', label: 'Vitamin A', unit: 'µg', defaultTarget: { min: 900, max: 3000 } },
    { key: 'vitaminC', label: 'Vitamin C', unit: 'mg', defaultTarget: { min: 90, max: 2000 } },
    { key: 'vitaminD', label: 'Vitamin D', unit: 'µg', defaultTarget: { min: 15, max: 100 } },
    { key: 'vitaminE', label: 'Vitamin E', unit: 'mg', defaultTarget: { min: 15, max: 1000 } },
    { key: 'vitaminK', label: 'Vitamin K', unit: 'µg', defaultTarget: { min: 120, max: 1000 } }, // No established UL
    { key: 'thiamin', label: 'Thiamin (B1)', unit: 'mg', defaultTarget: { min: 1.2, max: 10 } }, // No established UL
    { key: 'riboflavin', label: 'Riboflavin (B2)', unit: 'mg', defaultTarget: { min: 1.3, max: 10 } }, // No established UL
    { key: 'niacin', label: 'Niacin (B3)', unit: 'mg', defaultTarget: { min: 16, max: 100 } }, // 35mg UL is supplemental/fortified only
    { key: 'vitaminB6', label: 'Vitamin B6', unit: 'mg', defaultTarget: { min: 1.7, max: 100 } },
    { key: 'folate', label: 'Folate (B9)', unit: 'µg', defaultTarget: { min: 400, max: 1000 } }, // DFE mcg
    { key: 'vitaminB12', label: 'Vitamin B12', unit: 'µg', defaultTarget: { min: 2.4, max: 25 } }, // No established UL
    { key: 'choline', label: 'Choline', unit: 'mg', defaultTarget: { min: 550, max: 3500 } },
] as const;

export function createDefaultTargets(): Record<TrackedNutrientKey, { min: number; max: number }> {
    const entries = TRACKED_NUTRIENTS.map((n) => [n.key, { ...n.defaultTarget }]);
    return Object.fromEntries(entries) as Record<TrackedNutrientKey, { min: number; max: number }>;
}
