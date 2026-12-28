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

interface FoodAttribute {
    name?: string;
    value?: string;
    foodAttributeType?: {
        id?: number;
        name?: string;
    };
}

interface RawFood {
    fdcId?: number;
    description: string;
    foodNutrients?: FoodNutrient[];
    foodAttributes?: FoodAttribute[];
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

// Survey boilerplate in USDA FNDDS "Additional Description" attributes that hurts search relevance
const NOISY_ATTRIBUTE_PATTERNS: readonly RegExp[] = [
    /\bNS\b/i,
    /\bNFS\b/i,
    /^(all|any|other)\b/i,
    /^with or without\b/i,
    /^(from|on) /i,
    /^pre-sliced\b/i,
    /^cooking spray\b/i,
    /^canned,\s*commercially\b/i,
    /\bother than\b/i,
    /^all meat,\s*poultry/i,
    /^almond,\s*coconut,\s*rice,\s*or soy milk$/i,
    /^vegetables other than\b/i,
    /^diet,\s*low calorie/i,
    /^white,\s*cheese,\s*vodka/i,
    /^butter or oil-based sauce$/i,
    /^marinara,\s*red sauce$/i,
    /^peppers and\/or onions$/i,
    /^bread,\s*bun or roll$/i,
    /^spaghetti,\s*any shape pasta$/i,
];

// Curated grocery / US-UK terminology pairs added as aliases when matching terms appear
const CURATED_SYNONYMS: ReadonlyArray<readonly [RegExp, readonly string[]]> = [
    [/\beggplant\b/i, ['aubergine']],
    [/\bzucchini\b/i, ['courgette']],
    [/\bshrimp\b/i, ['prawns']],
    [/\bcilantro\b/i, ['coriander']],
    [/\barugula\b/i, ['rocket']],
    [/\bchickpeas?\b/i, ['garbanzo', 'garbanzo beans']],
    [/\boatmeal\b/i, ['oats', 'porridge']],
    [/\boats\b/i, ['oatmeal', 'porridge']],
    [/\bpeppers,\s*(sweet|green|red)\b/i, ['bell pepper', 'sweet pepper']],
    [/\bpeppers,\s*hot\b/i, ['chili pepper', 'hot pepper']],
    [/\bonions,\s*green\b/i, ['scallion', 'scallions', 'spring onion']],
    [/\bground\s+(beef|turkey|pork|chicken|lamb)\b/i, ['minced meat', 'mince']],
    [/\b(fat free|nonfat)\b/i, ['skim', 'skimmed']],
    [/\bwhole wheat\b/i, ['wholemeal', 'whole grain']],
    [/\byogurt\b/i, ['yoghurt']],
    [/\bdonut\b/i, ['doughnut']],
    [/\bchili\b/i, ['chilli']],
    [/\brutabaga\b/i, ['swede']],
    [/\bcornstarch\b/i, ['cornflour']],
    [/\bpowdered sugar\b/i, ['icing sugar', 'confectioners sugar']],
    [/\bcantaloupe\b/i, ['rockmelon']],
    [/\bcanola oil\b/i, ['rapeseed oil']],
    [/\bsnow\s*peas?\b/i, ['mangetout']],
    [/\bheavy cream\b/i, ['double cream']],
    [/\bhalf and half\b/i, ['single cream']],
    [/\bsweet potato\b/i, ['yam']],
    [/\bsoybean curd\b/i, ['tofu', 'bean curd']],
];

function stripNfsLabel(description: string): string {
    return description
        .replace(/\s+or\s+NFS\b/gi, '')
        .replace(/,\s*NFS\s*,/gi, ',')
        .replace(/,\s*NFS\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .replace(/,\s*$/g, '')
        .trim();
}

function buildDisplayNames(items: readonly RawFood[]): string[] {
    const nonNfsNames = new Set(
        items
            .map((item) => item.description.trim())
            .filter((name) => !/\bNFS\b/.test(name))
    );

    const usedNames = new Set(nonNfsNames);

    return items.map((item) => {
        const rawName = item.description.trim();
        if (!/\bNFS\b/.test(rawName)) {
            return rawName;
        }

        const cleaned = stripNfsLabel(rawName);
        if (!cleaned) {
            return rawName;
        }

        if (!usedNames.has(cleaned)) {
            usedNames.add(cleaned);
            return cleaned;
        }

        const disambiguated = `${cleaned} (generic)`;
        usedNames.add(disambiguated);
        return disambiguated;
    });
}

function extractAliases(item: RawFood, displayName: string): string[] {
    const seen = new Set<string>();
    const aliases: string[] = [];
    const normalizedDisplay = displayName.toLowerCase();

    const addAlias = (candidate: string) => {
        const trimmed = candidate.trim();
        if (!trimmed) return;
        const lower = trimmed.toLowerCase();
        if (lower === normalizedDisplay || seen.has(lower)) return;
        seen.add(lower);
        aliases.push(trimmed);
    };

    for (const attr of item.foodAttributes ?? []) {
        if (attr.foodAttributeType?.name !== 'Additional Description') continue;
        const value = attr.value?.trim();
        if (!value || value.length > 50) continue;
        if (NOISY_ATTRIBUTE_PATTERNS.some((pattern) => pattern.test(value))) continue;
        addAlias(value);
    }

    const combinedText = `${displayName} ${aliases.join(' ')}`;
    for (const [pattern, extras] of CURATED_SYNONYMS) {
        if (pattern.test(combinedText)) {
            for (const extra of extras) {
                addAlias(extra);
            }
        }
    }

    return aliases;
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

        const validFoods = sourceFoods.filter(
            (item) => Array.isArray(item.foodNutrients) && item.foodNutrients.length > 0
        );
        const displayNames = buildDisplayNames(validFoods);

        const transformedFoods = validFoods.map((item, index) => {
            const nutrients = item.foodNutrients ?? [];
            const group =
                item.wweiaFoodCategory?.wweiaFoodCategoryDescription ??
                item.foodCategory?.description;
            const name = displayNames[index];
            const aliases = extractAliases(item, name);

            return {
                id: item.fdcId ? String(item.fdcId) : String(index + 1),
                name,
                ...(group ? { group } : {}),
                ...(aliases.length > 0 ? { aliases } : {}),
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
