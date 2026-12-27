import type { Food, Portion, Nutrition } from '../types';

export function calculatePortions(foods: Food[], targetKcal: number = 2000): Portion[] {
    if (foods.length === 0) return [];

    const targetPerFood = targetKcal / foods.length;

    return foods.map((food) => {
        // food.nutrition.calories is per 100g
        // (target / calories_per_100g) * 100 = grams needed

        // Safety check for zero calories to avoid infinity
        if (food.nutrition.calories === 0) {
            return {
                food,
                weight: 0,
                totalCalories: 0
            };
        }

        const weight = (targetPerFood / food.nutrition.calories) * 100;

        return {
            food,
            weight: parseFloat(weight.toFixed(1)), // Round to 1 decimal
            totalCalories: parseFloat(targetPerFood.toFixed(1))
        };
    });
}

const OPTIONAL_NUTRIENT_KEYS = [
    'saturatedFat',
    'monounsaturatedFat',
    'polyunsaturatedFat',
    'cholesterol',
    'fiber',
    'sugar',
    'sodium',
    'potassium',
    'calcium',
    'iron',
    'magnesium',
    'phosphorus',
    'zinc',
    'copper',
    'selenium',
    'vitaminA',
    'vitaminC',
    'vitaminD',
    'vitaminE',
    'vitaminK',
    'thiamin',
    'riboflavin',
    'niacin',
    'vitaminB6',
    'folate',
    'vitaminB12',
    'choline',
] as const;

export function calculateTotalNutrition(portions: Portion[]): Nutrition {
    const initial: Nutrition = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        saturatedFat: 0,
        monounsaturatedFat: 0,
        polyunsaturatedFat: 0,
        cholesterol: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
        potassium: 0,
        calcium: 0,
        iron: 0,
        magnesium: 0,
        phosphorus: 0,
        zinc: 0,
        copper: 0,
        selenium: 0,
        vitaminA: 0,
        vitaminC: 0,
        vitaminD: 0,
        vitaminE: 0,
        vitaminK: 0,
        thiamin: 0,
        riboflavin: 0,
        niacin: 0,
        vitaminB6: 0,
        folate: 0,
        vitaminB12: 0,
        choline: 0,
    };

    return portions.reduce((acc, portion) => {
        const ratio = portion.weight / 100;
        const n = portion.food.nutrition;

        acc.calories += portion.totalCalories;
        acc.protein += n.protein * ratio;
        acc.carbs += n.carbs * ratio;
        acc.fat += n.fat * ratio;

        for (const key of OPTIONAL_NUTRIENT_KEYS) {
            acc[key] = (acc[key] ?? 0) + (n[key] ?? 0) * ratio;
        }

        return acc;
    }, initial);
}
