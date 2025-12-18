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
});
