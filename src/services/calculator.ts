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

export function calculateTotalNutrition(portions: Portion[]): Nutrition {
    return portions.reduce(
        (acc, portion) => {
            const ratio = portion.weight / 100;
            const n = portion.food.nutrition;

            return {
                calories: acc.calories + portion.totalCalories,
                protein: acc.protein + (n.protein * ratio),
                carbs: acc.carbs + (n.carbs * ratio),
                fat: acc.fat + (n.fat * ratio),
                // Detailed macros
                saturatedFat: (acc.saturatedFat || 0) + ((n.saturatedFat || 0) * ratio),
                fiber: (acc.fiber || 0) + ((n.fiber || 0) * ratio),
                sugar: (acc.sugar || 0) + ((n.sugar || 0) * ratio),
                // Micros
                sodium: (acc.sodium || 0) + ((n.sodium || 0) * ratio),
                potassium: (acc.potassium || 0) + ((n.potassium || 0) * ratio),
                vitaminA: (acc.vitaminA || 0) + ((n.vitaminA || 0) * ratio),
                vitaminC: (acc.vitaminC || 0) + ((n.vitaminC || 0) * ratio),
                calcium: (acc.calcium || 0) + ((n.calcium || 0) * ratio),
                iron: (acc.iron || 0) + ((n.iron || 0) * ratio),
            };
        },
        {
            calories: 0, protein: 0, carbs: 0, fat: 0,
            saturatedFat: 0, fiber: 0, sugar: 0,
            sodium: 0, potassium: 0, vitaminA: 0, vitaminC: 0, calcium: 0, iron: 0
        }
    );
}
