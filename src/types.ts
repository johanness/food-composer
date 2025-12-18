export interface Nutrition {
    calories: number; // kcal per 100g
    protein: number; // g per 100g
    carbs: number; // g per 100g
    fat: number; // g per 100g
}

export interface Food {
    id: string;
    name: string;
    nutrition: Nutrition;
}

export interface Portion {
    food: Food;
    weight: number; // grams
    totalCalories: number;
}
