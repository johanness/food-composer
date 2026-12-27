// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { nextTick } from 'vue';
import {
    useSavedGroupsStore,
    SAVED_GROUPS_STORAGE_KEY,
    getCanonicalGroupKey,
} from './savedGroupsStore';

describe('Saved Groups Store', () => {
    beforeEach(() => {
        localStorage.clear();
        setActivePinia(createPinia());
    });

    it('creates, persists, and restores saved food groups', async () => {
        const store = useSavedGroupsStore();
        const created = store.saveGroup('Veggie Mix', ['2709765', '2709220']);
        await nextTick();

        expect(created).not.toBeNull();
        expect(store.groups).toHaveLength(1);

        const raw = localStorage.getItem(SAVED_GROUPS_STORAGE_KEY);
        expect(raw).toContain('Veggie Mix');

        setActivePinia(createPinia());
        const rehydrated = useSavedGroupsStore();
        expect(rehydrated.groups).toHaveLength(1);
        expect(rehydrated.groups[0].name).toBe('Veggie Mix');
        expect(rehydrated.groups[0].foodIds).toEqual(['2709765', '2709220']);
    });

    it('matches local groups independent of food order', () => {
        const store = useSavedGroupsStore();
        store.saveGroup('Seafood Duo', ['2706337', '2708809']);

        expect(getCanonicalGroupKey(['2708809', '2706337', '2706337'])).toBe('2706337.2708809');
        const matched = store.findMatchingGroup(['2708809', '2706337']);
        expect(matched?.name).toBe('Seafood Duo');
        expect(store.findMatchingGroup(['2706337'])).toBeUndefined();
        expect(store.findMatchingGroup([])).toBeUndefined();
    });

    it('updates existing group when saving with the same name and deletes by id', () => {
        const store = useSavedGroupsStore();
        const first = store.saveGroup('Breakfast', ['2706337']);
        const updated = store.saveGroup('breakfast', ['2706337', '2708809']);

        expect(store.groups).toHaveLength(1);
        expect(updated?.id).toBe(first?.id);
        expect(updated?.foodIds).toEqual(['2706337', '2708809']);

        store.deleteGroup(first!.id);
        expect(store.groups).toHaveLength(0);
    });
});
