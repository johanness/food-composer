// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { nextTick } from 'vue';
import { useFoodStore } from './foodStore';
import { getFoodById } from '../services/searchService';

describe('Food Store URL sync', () => {
    beforeEach(() => {
        window.history.replaceState(null, '', '/');
        setActivePinia(createPinia());
    });

    it('restores selected foods, calorie target, and custom goals from the URL on init', () => {
        window.history.replaceState(null, '', '/?f=1m081.1m24p&k=2400&g=pr-80-180');

        const store = useFoodStore();
        expect(store.selectedFoods.map((f) => f.id)).toEqual(['2706337', '2708809']);
        expect(store.targetKcal).toBe(2400);
        expect(store.targets.protein).toEqual({ min: 80, max: 180 });
    });

    it('updates the URL via replaceState as store state changes and omits defaults', async () => {
        const store = useFoodStore();
        const abalone = getFoodById('2706337')!;
        const adobo = getFoodById('2708809')!;

        store.addFood(abalone);
        store.addFood(adobo);
        store.setTarget(2500);
        store.setNutrientTarget('sodium', 0, 1500);
        await nextTick();

        expect(window.location.search).toBe('?f=1m081.1m24p&k=2500&g=na-0-1500');
        expect(store.getShareUrl()).toContain('?f=1m081.1m24p&k=2500&g=na-0-1500');

        store.removeFood('2706337');
        store.removeFood('2708809');
        store.setTarget(2000);
        store.setNutrientTarget('sodium', 0, 2300);
        await nextTick();

        expect(window.location.search).toBe('');
    });
});
