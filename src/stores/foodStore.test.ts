import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useFoodStore } from './foodStore';
import type { Food } from '../types';

const mockFood: Food = {
    id: '1',
    name: 'Test',
    nutrition: { calories: 100, protein: 10, carbs: 10, fat: 10 }
};

describe('Food Store', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
    });

    it('adds food', () => {
        const store = useFoodStore();
        store.addFood(mockFood);
        expect(store.selectedFoods).toHaveLength(1);
        expect(store.portions).toHaveLength(1);
        expect(store.portions[0].weight).toBe(2000);
    });

    it('removes food', () => {
        const store = useFoodStore();
        store.addFood(mockFood);
        store.removeFood('1');
        expect(store.selectedFoods).toHaveLength(0);
    });

    it('updates target kcal', () => {
        const store = useFoodStore();
        store.addFood(mockFood); // 1 food
        store.setTarget(3000);
        // 3000 / 100 = 30 * 100 = 3000
        expect(store.portions[0].weight).toBe(3000);
    });

    it('uses official 2000 kcal reference nutrient targets by default', () => {
        const store = useFoodStore();
        expect(store.targets.protein).toEqual({ min: 50, max: 175 });
        expect(store.targets.carbs).toEqual({ min: 225, max: 325 });
        expect(store.targets.fat).toEqual({ min: 44, max: 78 });
        expect(store.targets.vitaminA).toEqual({ min: 900, max: 3000 });
        expect(store.targets.vitaminC).toEqual({ min: 90, max: 2000 });
        expect(store.targets.iron).toEqual({ min: 18, max: 45 });
        expect(store.targets.vitaminB12).toEqual({ min: 2.4, max: 25 });
        expect(store.targets.vitaminD).toEqual({ min: 15, max: 100 });
        expect(store.targets.magnesium).toEqual({ min: 420, max: 1200 });
    });

    it('updates individual nutrient targets', () => {
        const store = useFoodStore();
        store.setNutrientTarget('protein', 80, 140);
        expect(store.targets.protein).toEqual({ min: 80, max: 140 });
    });
});
