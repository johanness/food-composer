// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { mount } from '@vue/test-utils';
import PlateComposer from './PlateComposer.vue';
import { useFoodStore } from '../stores/foodStore';
import { getFoodById } from '../services/searchService';

describe('PlateComposer', () => {
    beforeEach(() => {
        localStorage.clear();
        window.history.replaceState(null, '', '/');
        setActivePinia(createPinia());
    });

    it('shows the Share CTA next to Compare only after a food is selected', async () => {
        const store = useFoodStore();
        const wrapper = mount(PlateComposer);

        const findShareButton = () =>
            wrapper.findAll('button').find((b) => b.text().trim() === 'Share');
        const findCompareButton = () =>
            wrapper.findAll('button').find((b) => b.text().trim() === 'Compare');

        expect(findCompareButton()).toBeDefined();
        expect(findShareButton()).toBeUndefined();

        const food = getFoodById('2707435')!;
        store.addFood(food);
        await wrapper.vm.$nextTick();

        expect(findShareButton()).toBeDefined();
    });
});
