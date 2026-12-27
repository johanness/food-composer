// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { mount } from '@vue/test-utils';
import GroupPanel from './GroupPanel.vue';
import { useFoodStore } from '../stores/foodStore';
import { useSavedGroupsStore } from '../stores/savedGroupsStore';

describe('GroupPanel', () => {
    beforeEach(() => {
        localStorage.clear();
        window.history.replaceState(null, '', '/');
        setActivePinia(createPinia());
    });

    it('shows a local named group as selected when URL foods match it', () => {
        const savedStore = useSavedGroupsStore();
        const saved = savedStore.saveGroup('Mash & Carrots', ['2709765', '2706337']);

        window.history.replaceState(null, '', '/?f=1m081.1m2v9');
        const foodStore = useFoodStore();

        const wrapper = mount(GroupPanel, {
            props: {
                slotKey: 'a',
                portions: foodStore.portions,
                name: foodStore.groupAName,
                isComparing: false,
                isActive: true,
            },
        });

        const select = wrapper.find('select');
        expect((select.element as HTMLSelectElement).value).toBe(saved!.id);
        expect(wrapper.text()).toContain('Mash & Carrots');
    });

    it('saves a named group immediately in a single click', async () => {
        window.history.replaceState(null, '', '/?f=1m081.1m2v9&n=Quick+Mix');
        const foodStore = useFoodStore();
        const savedStore = useSavedGroupsStore();

        const wrapper = mount(GroupPanel, {
            props: {
                slotKey: 'a',
                portions: foodStore.portions,
                name: foodStore.groupAName,
                isComparing: false,
                isActive: true,
            },
        });

        const saveButton = wrapper.findAll('button').find((b) => b.text().trim() === 'Save');
        expect(saveButton).toBeDefined();

        await saveButton!.trigger('click');

        expect(savedStore.groups).toHaveLength(1);
        expect(savedStore.groups[0].name).toBe('Quick Mix');
        expect(savedStore.groups[0].foodIds).toEqual(['2706337', '2709765']);
        expect(wrapper.find('form').exists()).toBe(false);
    });
});
