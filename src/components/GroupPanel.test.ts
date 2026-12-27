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
});
