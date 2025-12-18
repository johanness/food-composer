
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RAW_DATA_PATH = path.join(__dirname, '../data/foods-raw.json');
const OUTPUT_PATH = path.join(__dirname, '../data/foods.json');

// Nutrient IDs from USDA FDC
// Using arrays for fallbacks (preferred first)
const NUTRIENT_MAPPING = {
    calories: ['208', '957', '958'], // Energy (kcal), Atwater General, Atwater Specific
    protein: ['203'],
    fat: ['204'],
    carbs: ['205'],
    fiber: ['291'],
    sugar: ['269.3', '269', '2000'], // Sugars Total (269.3 is common in new data, 269 in older?)
    saturatedFat: ['606'],
    sodium: ['307'],
    potassium: ['306'],
    vitaminA: ['320', '319'], // RAE, then Retinol if RAE missing
    vitaminC: ['401'],
    calcium: ['301'],
    iron: ['303'],
};

interface FoodNutrient {
    nutrient: {
        number: string;
        name: string;
        unitName: string;
    };
    amount: number;
}

interface RawFood {
    description: string;
    foodNutrients: FoodNutrient[];
}

interface RawData {
    FoundationFoods: RawFood[];
}

function getNutrient(nutrients: FoodNutrient[], numbers: string[]): number {
    for (const num of numbers) {
        const n = nutrients.find((n) => n.nutrient.number === num);
        // Ensure amount is a number and defined
        if (n && typeof n.amount === 'number') {
            return n.amount;
        }
    }
    return 0;
}

function transform() {
    try {
        const rawDataContent = fs.readFileSync(RAW_DATA_PATH, 'utf-8');
        const rawData: RawData = JSON.parse(rawDataContent);

        const transformedFoods = rawData.FoundationFoods.map((item, index) => {
            const nutrients = item.foodNutrients;

            return {
                id: (index + 1).toString(),
                name: item.description,
                nutrition: {
                    calories: getNutrient(nutrients, NUTRIENT_MAPPING.calories),
                    protein: getNutrient(nutrients, NUTRIENT_MAPPING.protein),
                    carbs: getNutrient(nutrients, NUTRIENT_MAPPING.carbs),
                    fat: getNutrient(nutrients, NUTRIENT_MAPPING.fat),

                    saturatedFat: getNutrient(nutrients, NUTRIENT_MAPPING.saturatedFat),
                    fiber: getNutrient(nutrients, NUTRIENT_MAPPING.fiber),
                    sugar: getNutrient(nutrients, NUTRIENT_MAPPING.sugar),
                    sodium: getNutrient(nutrients, NUTRIENT_MAPPING.sodium),
                    potassium: getNutrient(nutrients, NUTRIENT_MAPPING.potassium),
                    vitaminA: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminA),
                    vitaminC: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminC),
                    calcium: getNutrient(nutrients, NUTRIENT_MAPPING.calcium),
                    iron: getNutrient(nutrients, NUTRIENT_MAPPING.iron),
                },
            };
        });

        transformedFoods.sort((a, b) => a.name.localeCompare(b.name));

        fs.writeFileSync(OUTPUT_PATH, JSON.stringify(transformedFoods, null, 2));
        console.log(`Successfully transformed ${transformedFoods.length} foods.`);
        console.log(`Output written to ${OUTPUT_PATH}`);

    } catch (error) {
        console.error('Error transforming data:', error);
        process.exit(1);
    }
}

transform();
