import { describe, it, expect } from 'vitest';
import { searchFoods } from './searchService';

describe('searchService', () => {
    it('returns all foods when query is empty', () => {
        const results = searchFoods('');
        expect(results.length).toBeGreaterThan(10);
    });

    it('finds "Chicken" when searching for "chk"', () => {
        const results = searchFoods('chk');
        const chicken = results.find(f => f.name.includes('Chicken'));
        expect(chicken).toBeDefined();
    });

    it('finds "Avocado" when searching for "vo"', () => {
        const results = searchFoods('vo');
        const avocado = results.find(f => f.name.includes('Avocado'));
        expect(avocado).toBeDefined();
    });

    it('loads Survey Foods (FNDDS) with groups and extended nutrients like Vitamin B12', () => {
        const all = searchFoods('');
        expect(all.length).toBeGreaterThan(5000);
        const salmon = all.find(f => f.name === 'Fish, salmon, baked or broiled');
        expect(salmon).toBeDefined();
        expect(salmon?.group).toBeTruthy();
        expect(salmon?.nutrition.vitaminB12).toBeGreaterThan(0);
        expect(salmon?.nutrition.vitaminD).toBeGreaterThan(0);
    });
});
