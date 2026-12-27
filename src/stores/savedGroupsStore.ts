import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export const SAVED_GROUPS_STORAGE_KEY = 'food-composer-saved-groups';

export interface SavedFoodGroup {
    id: string;
    name: string;
    foodIds: string[];
    updatedAt: number;
}

/**
 * Produces an order-independent canonical key for a set of food IDs
 * so matching against local saved groups ignores item order and duplicates.
 */
export function getCanonicalGroupKey(foodIds: readonly string[]): string {
    if (foodIds.length === 0) return '';
    return Array.from(new Set(foodIds)).sort().join('.');
}

function readStoredGroups(): SavedFoodGroup[] {
    try {
        if (typeof localStorage === 'undefined') return [];
        const raw = localStorage.getItem(SAVED_GROUPS_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed.filter(
            (item): item is SavedFoodGroup =>
                Boolean(item) &&
                typeof item.id === 'string' &&
                typeof item.name === 'string' &&
                Array.isArray(item.foodIds) &&
                item.foodIds.every((id: unknown) => typeof id === 'string') &&
                typeof item.updatedAt === 'number'
        );
    } catch {
        return [];
    }
}

function writeStoredGroups(groups: SavedFoodGroup[]): void {
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(SAVED_GROUPS_STORAGE_KEY, JSON.stringify(groups));
        }
    } catch {
        // Ignore storage errors (e.g. private browsing / quota)
    }
}

function createGroupId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `grp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useSavedGroupsStore = defineStore('savedGroups', () => {
    const groups = ref<SavedFoodGroup[]>(readStoredGroups());

    watch(
        groups,
        (next) => {
            writeStoredGroups(next);
        },
        { deep: true }
    );

    function findMatchingGroup(foodIds: readonly string[]): SavedFoodGroup | undefined {
        const targetKey = getCanonicalGroupKey(foodIds);
        if (!targetKey) return undefined;
        return groups.value.find((g) => getCanonicalGroupKey(g.foodIds) === targetKey);
    }

    function saveGroup(name: string, foodIds: readonly string[]): SavedFoodGroup | null {
        const trimmedName = name.trim();
        const uniqueIds = Array.from(new Set(foodIds));
        if (!trimmedName || uniqueIds.length === 0) return null;

        const existingByName = groups.value.find(
            (g) => g.name.toLowerCase() === trimmedName.toLowerCase()
        );
        if (existingByName) {
            existingByName.name = trimmedName;
            existingByName.foodIds = uniqueIds;
            existingByName.updatedAt = Date.now();
            return existingByName;
        }

        const created: SavedFoodGroup = {
            id: createGroupId(),
            name: trimmedName,
            foodIds: uniqueIds,
            updatedAt: Date.now(),
        };
        groups.value.push(created);
        return created;
    }

    function deleteGroup(id: string): void {
        groups.value = groups.value.filter((g) => g.id !== id);
    }

    function getGroupById(id: string): SavedFoodGroup | undefined {
        return groups.value.find((g) => g.id === id);
    }

    return {
        groups,
        findMatchingGroup,
        saveGroup,
        deleteGroup,
        getGroupById,
    };
});
