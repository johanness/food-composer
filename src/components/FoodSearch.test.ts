// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { mount } from '@vue/test-utils';
import FoodSearch from './FoodSearch.vue';
import { useFoodStore } from '../stores/foodStore';

describe('FoodSearch', () => {
    beforeEach(() => {
        localStorage.clear();
        window.history.replaceState(null, '', '/');
        setActivePinia(createPinia());
    });

    it('displays category and matched aliases when searching by synonym', async () => {
        const wrapper = mount(FoodSearch);
        const input = wrapper.find('input[type="text"]');

        await input.setValue('tofu');

        const options = wrapper.findAll('[role="option"]');
        expect(options.length).toBeGreaterThan(0);
        expect(options[0].text()).toContain('Soybean curd');
        expect(options[0].text()).toContain('Soy and meat-alternative products');
        expect(options[0].text()).toContain('aka tofu');
    });

    it('supports keyboard navigation and Enter selection', async () => {
        const store = useFoodStore();
        const wrapper = mount(FoodSearch);
        const input = wrapper.find('input[type="text"]');

        await input.setValue('tofu');
        await input.trigger('keydown', { key: 'ArrowDown' });
        await input.trigger('keydown', { key: 'Enter' });

        expect(store.selectedFoods).toHaveLength(1);
        expect(store.selectedFoods[0].name).toBe('Soybean curd cheese');
        expect(wrapper.find('[role="listbox"]').exists()).toBe(false);
    });

    it('closes the dropdown on Escape and supports category filtering', async () => {
        const wrapper = mount(FoodSearch);
        const input = wrapper.find('input[type="text"]');

        await input.setValue('apple');
        expect(wrapper.find('[role="listbox"]').exists()).toBe(true);

        await input.trigger('keydown', { key: 'Escape' });
        expect(wrapper.find('[role="listbox"]').exists()).toBe(false);

        await input.setValue('');
        await input.trigger('focus');
        await input.setValue('soy');
        const categorySelect = wrapper.find('select[aria-label="Filter by food category"]');
        await categorySelect.setValue('Soy and meat-alternative products');

        const options = wrapper.findAll('[role="option"]');
        expect(options.length).toBeGreaterThan(0);
        expect(options.every((opt) => opt.text().includes('Soy and meat-alternative products'))).toBe(true);
    });
});
