export interface Nutrition {
    calories: number; // kcal per 100g
    protein: number; // g
    carbs: number; // g
    fat: number; // g
    // Detailed macros & lipids
    saturatedFat?: number; // g
    monounsaturatedFat?: number; // g
    polyunsaturatedFat?: number; // g
    cholesterol?: number; // mg
    fiber?: number; // g
    sugar?: number; // g
    // Minerals
    sodium?: number; // mg
    potassium?: number; // mg
    calcium?: number; // mg
    iron?: number; // mg
    magnesium?: number; // mg
    phosphorus?: number; // mg
    zinc?: number; // mg
    copper?: number; // mg
    selenium?: number; // mcg
    // Vitamins
    vitaminA?: number; // mcg RAE
    vitaminC?: number; // mg
    vitaminD?: number; // mcg
    vitaminE?: number; // mg
    vitaminK?: number; // mcg
    thiamin?: number; // mg (B1)
    riboflavin?: number; // mg (B2)
    niacin?: number; // mg (B3)
    vitaminB6?: number; // mg
    folate?: number; // mcg DFE
    vitaminB12?: number; // mcg
    choline?: number; // mg
}

export interface Food {
    id: string;
    name: string;
    group?: string;
    aliases?: string[];
    nutrition: Nutrition;
}

export interface Portion {
    food: Food;
    weight: number; // grams
    totalCalories: number;
}
