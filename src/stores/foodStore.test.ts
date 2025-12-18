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
});
