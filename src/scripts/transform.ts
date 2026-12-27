import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RAW_GZ_PATH = path.join(__dirname, '../data/foods-raw.json.gz');
const RAW_JSON_PATH = path.join(__dirname, '../data/foods-raw.json');
const OUTPUT_PATH = path.join(__dirname, '../data/foods.json');

// Nutrient numbers from USDA FoodData Central (preferred first)
const NUTRIENT_MAPPING = {
    calories: ['208', '957', '958'],
    protein: ['203'],
    carbs: ['205'],
    fat: ['204'],
    saturatedFat: ['606'],
    monounsaturatedFat: ['645'],
    polyunsaturatedFat: ['646'],
    cholesterol: ['601'],
    fiber: ['291'],
    sugar: ['269', '269.3', '2000'],
    sodium: ['307'],
    potassium: ['306'],
    calcium: ['301'],
    iron: ['303'],
    magnesium: ['304'],
    phosphorus: ['305'],
    zinc: ['309'],
    copper: ['312'],
    selenium: ['317'],
    vitaminA: ['320', '319'], // RAE mcg
    vitaminC: ['401'],
    vitaminD: ['328'], // D2 + D3 mcg
    vitaminE: ['323'], // alpha-tocopherol mg
    vitaminK: ['430'], // phylloquinone mcg
    thiamin: ['404'],
    riboflavin: ['405'],
    niacin: ['406'],
    vitaminB6: ['415'],
    folate: ['435', '417'], // DFE mcg preferred, fallback to total folate
    vitaminB12: ['418'],
    choline: ['421'],
} as const;

interface FoodNutrient {
    nutrient?: {
        number?: string;
        name?: string;
        unitName?: string;
    };
    amount?: number;
}

interface RawFood {
    fdcId?: number;
    description: string;
    foodNutrients?: FoodNutrient[];
    wweiaFoodCategory?: {
        wweiaFoodCategoryDescription?: string;
    };
    foodCategory?: {
        description?: string;
    };
}

interface RawData {
    SurveyFoods?: RawFood[];
    FoundationFoods?: RawFood[];
}

function getNutrient(nutrients: FoodNutrient[], numbers: readonly string[]): number {
    for (const num of numbers) {
        const match = nutrients.find((n) => n.nutrient?.number === num);
        if (match && typeof match.amount === 'number') {
            return match.amount;
        }
    }
    return 0;
}

function readRawData(): RawData {
    if (fs.existsSync(RAW_GZ_PATH)) {
        const compressed = fs.readFileSync(RAW_GZ_PATH);
        return JSON.parse(zlib.gunzipSync(compressed).toString('utf-8')) as RawData;
    }
    return JSON.parse(fs.readFileSync(RAW_JSON_PATH, 'utf-8')) as RawData;
}

function transform() {
    try {
        const rawData = readRawData();
        const sourceFoods = rawData.SurveyFoods ?? rawData.FoundationFoods ?? [];

        const transformedFoods = sourceFoods
            .filter((item) => Array.isArray(item.foodNutrients) && item.foodNutrients.length > 0)
            .map((item, index) => {
                const nutrients = item.foodNutrients ?? [];
                const group =
                    item.wweiaFoodCategory?.wweiaFoodCategoryDescription ??
                    item.foodCategory?.description;

                return {
                    id: item.fdcId ? String(item.fdcId) : String(index + 1),
                    name: item.description,
                    ...(group ? { group } : {}),
                    nutrition: {
                        calories: getNutrient(nutrients, NUTRIENT_MAPPING.calories),
                        protein: getNutrient(nutrients, NUTRIENT_MAPPING.protein),
                        carbs: getNutrient(nutrients, NUTRIENT_MAPPING.carbs),
                        fat: getNutrient(nutrients, NUTRIENT_MAPPING.fat),
                        saturatedFat: getNutrient(nutrients, NUTRIENT_MAPPING.saturatedFat),
                        monounsaturatedFat: getNutrient(nutrients, NUTRIENT_MAPPING.monounsaturatedFat),
                        polyunsaturatedFat: getNutrient(nutrients, NUTRIENT_MAPPING.polyunsaturatedFat),
                        cholesterol: getNutrient(nutrients, NUTRIENT_MAPPING.cholesterol),
                        fiber: getNutrient(nutrients, NUTRIENT_MAPPING.fiber),
                        sugar: getNutrient(nutrients, NUTRIENT_MAPPING.sugar),
                        sodium: getNutrient(nutrients, NUTRIENT_MAPPING.sodium),
                        potassium: getNutrient(nutrients, NUTRIENT_MAPPING.potassium),
                        calcium: getNutrient(nutrients, NUTRIENT_MAPPING.calcium),
                        iron: getNutrient(nutrients, NUTRIENT_MAPPING.iron),
                        magnesium: getNutrient(nutrients, NUTRIENT_MAPPING.magnesium),
                        phosphorus: getNutrient(nutrients, NUTRIENT_MAPPING.phosphorus),
                        zinc: getNutrient(nutrients, NUTRIENT_MAPPING.zinc),
                        copper: getNutrient(nutrients, NUTRIENT_MAPPING.copper),
                        selenium: getNutrient(nutrients, NUTRIENT_MAPPING.selenium),
                        vitaminA: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminA),
                        vitaminC: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminC),
                        vitaminD: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminD),
                        vitaminE: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminE),
                        vitaminK: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminK),
                        thiamin: getNutrient(nutrients, NUTRIENT_MAPPING.thiamin),
                        riboflavin: getNutrient(nutrients, NUTRIENT_MAPPING.riboflavin),
                        niacin: getNutrient(nutrients, NUTRIENT_MAPPING.niacin),
                        vitaminB6: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminB6),
                        folate: getNutrient(nutrients, NUTRIENT_MAPPING.folate),
                        vitaminB12: getNutrient(nutrients, NUTRIENT_MAPPING.vitaminB12),
                        choline: getNutrient(nutrients, NUTRIENT_MAPPING.choline),
                    },
                };
            });

        transformedFoods.sort((a, b) => a.name.localeCompare(b.name));

        // One item per line keeps diffs readable without excessive indentation overhead
        const serialized = '[\n' + transformedFoods.map((item) => JSON.stringify(item)).join(',\n') + '\n]\n';
        fs.writeFileSync(OUTPUT_PATH, serialized);
        console.log(`Successfully transformed ${transformedFoods.length} foods.`);
        console.log(`Output written to ${OUTPUT_PATH}`);
    } catch (error) {
        console.error('Error transforming data:', error);
        process.exit(1);
    }
}

transform();
