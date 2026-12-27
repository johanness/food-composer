import { describe, it, expect } from 'vitest';
import { calculatePortions, calculateTotalNutrition } from './calculator';
import type { Food } from '../types';

const mockFood1: Food = {
    id: '1',
    name: 'Test Food 100kcal',
    nutrition: { calories: 100, protein: 10, carbs: 10, fat: 10, vitaminB12: 1.5, magnesium: 25 }
};

const mockFood2: Food = {
    id: '2',
    name: 'Test Food 200kcal',
    nutrition: { calories: 200, protein: 20, carbs: 20, fat: 20, vitaminB12: 2.0, magnesium: 40 }
};

describe('calculator', () => {
    it('splits 2000 kcal equally for 1 food', () => {
        const portions = calculatePortions([mockFood1], 2000);
        expect(portions).toHaveLength(1);
        expect(portions[0].totalCalories).toBe(2000);
        expect(portions[0].weight).toBe(2000); // (2000 / 100) * 100 = 2000g
    });

    it('splits 2000 kcal equally for 2 foods', () => {
        const portions = calculatePortions([mockFood1, mockFood2], 2000);
        expect(portions).toHaveLength(2);

        // Each gets 1000 kcal
        expect(portions[0].totalCalories).toBe(1000);
        expect(portions[1].totalCalories).toBe(1000);

        expect(portions[0].weight).toBe(1000); // (1000 / 100) * 100 = 1000g
        expect(portions[1].weight).toBe(500);  // (1000 / 200) * 100 = 500g
    });

    it('calculates totals correctly', () => {
        const portions = calculatePortions([mockFood1, mockFood2], 2000);
        const totals = calculateTotalNutrition(portions);

        expect(totals.calories).toBeCloseTo(2000, 0);
        // Food 1: 1000g -> 100g protein
        // Food 2: 500g -> 100g protein
        // Total protein: 200
        expect(totals.protein).toBeCloseTo(200, 0);
        // Food 1: 1000g -> 15 mcg B12, 250 mg Mg
        // Food 2: 500g -> 10 mcg B12, 200 mg Mg
        expect(totals.vitaminB12).toBeCloseTo(25, 1);
        expect(totals.magnesium).toBeCloseTo(450, 0);
    });
});
