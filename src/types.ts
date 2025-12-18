export interface Nutrition {
    calories: number; // kcal per 100g
    protein: number; // g
    carbs: number; // g
    fat: number; // g
    // Detailed macros
    saturatedFat?: number; // g
    fiber?: number; // g
    sugar?: number; // g
    // Micros
    sodium?: number; // mg
    wPotassium?: number; // mg (optional, maybe not available for all) - Using 'potassium' instead of 'wPotassium'
    potassium?: number; // mg
    vitaminA?: number; // IU or mcg
    vitaminC?: number; // mg
    calcium?: number; // mg
    iron?: number; // mg
}

export interface Food {
    id: string;
    name: string;
    group?: string; // e.g. "Dairy", "Meat", "Vegetable"
    nutrition: Nutrition;
}

export interface Portion {
    food: Food;
    weight: number; // grams
    totalCalories: number;
}
