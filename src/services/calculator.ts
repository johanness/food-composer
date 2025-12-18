import type { Food, Portion } from '../types';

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

export function calculateTotalNutrition(portions: Portion[]) {
    return portions.reduce(
        (acc, portion) => {
            const ratio = portion.weight / 100;
            return {
                calories: acc.calories + portion.totalCalories,
                protein: acc.protein + portion.food.nutrition.protein * ratio,
                carbs: acc.carbs + portion.food.nutrition.carbs * ratio,
                fat: acc.fat + portion.food.nutrition.fat * ratio,
            };
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
}
