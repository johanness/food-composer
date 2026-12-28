import { describe, it, expect } from 'vitest';
import { getFoodGroups, getMatchedAliases, searchFoods } from './searchService';

describe('searchService', () => {
    it('returns all foods when query is empty', () => {
        const results = searchFoods('');
        expect(results.length).toBe(5431);
    });

    it('finds "Chicken" when searching for "chk"', () => {
        const results = searchFoods('chk');
        const chicken = results.find((f) => f.name.includes('Chicken'));
        expect(chicken).toBeDefined();
    });

    it('finds "Avocado" when searching for "vo"', () => {
        const results = searchFoods('vo');
        const avocado = results.find((f) => f.name.includes('Avocado'));
        expect(avocado).toBeDefined();
    });

    it('loads Survey Foods (FNDDS) with groups and extended nutrients like Vitamin B12', () => {
        const all = searchFoods('');
        expect(all.length).toBeGreaterThan(5000);
        const salmon = all.find((f) => f.name === 'Fish, salmon, baked or broiled');
        expect(salmon).toBeDefined();
        expect(salmon?.group).toBeTruthy();
        expect(salmon?.nutrition.vitaminB12).toBeGreaterThan(0);
        expect(salmon?.nutrition.vitaminD).toBeGreaterThan(0);
    });

    it('strips NFS labels from display names while keeping all generic foods', () => {
        const all = searchFoods('');
        expect(all.some((f) => /\bNFS\b/.test(f.name))).toBe(false);
        expect(all.some((f) => f.name === 'Cookie')).toBe(true);
        expect(all.some((f) => f.name === 'Milk')).toBe(true);
        expect(all.some((f) => f.name === 'Almonds')).toBe(true);
        expect(all.some((f) => f.name === 'Popsicle (generic)')).toBe(true);
    });

    it('finds foods via USDA Additional Description and curated grocery synonyms', () => {
        const tofuResults = searchFoods('tofu');
        expect(tofuResults[0]?.name).toBe('Soybean curd');
        expect(getMatchedAliases(tofuResults[0], 'tofu')).toContain('tofu');

        expect(searchFoods('zucchini').some((f) => f.name === 'Summer squash, green, raw')).toBe(true);
        expect(searchFoods('scallion').some((f) => f.name === 'Onions, green, raw')).toBe(true);
        expect(searchFoods('aubergine').some((f) => f.name === 'Eggplant, raw')).toBe(true);
        expect(searchFoods('bell pepper').some((f) => f.name === 'Peppers, sweet, red, raw')).toBe(true);
    });

    it('ranks plain whole staples ahead of composite dishes or desserts', () => {
        const appleResults = searchFoods('apple');
        expect(appleResults[0]?.name).toBe('Apple, raw');

        const eggResults = searchFoods('egg');
        expect(eggResults[0]?.name).toBe('Egg, whole, raw');

        const milkResults = searchFoods('milk');
        expect(milkResults[0]?.name).toBe('Milk');

        const yogurtResults = searchFoods('fat free yogurt');
        expect(yogurtResults[0]?.name).toBe('Yogurt, nonfat milk, plain');
    });

    it('supports category filtering and nutrition sorting', () => {
        const groups = getFoodGroups();
        expect(groups.length).toBeGreaterThan(100);

        const legumes = searchFoods('', {
            group: 'Beans, peas, legumes',
            sort: 'protein',
        });
        expect(legumes.length).toBeGreaterThan(0);
        expect(legumes.every((f) => f.group === 'Beans, peas, legumes')).toBe(true);
        for (let i = 1; i < legumes.length; i++) {
            expect(legumes[i - 1].nutrition.protein).toBeGreaterThanOrEqual(
                legumes[i].nutrition.protein
            );
        }
    });
});
