import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Food } from '../types';
import { calculatePortions, calculateTotalNutrition } from '../services/calculator';
import { createDefaultTargets, type TrackedNutrientKey } from '../constants/nutrients';
import { getFoodById } from '../services/searchService';
import {
    DEFAULT_TARGET_KCAL,
    applyUrlSearchParams,
    buildShareUrl,
    parseUrlSearchParams,
} from '../services/urlState';

export type GroupSlot = 'a' | 'b';

function readBrowserSearch(): string {
    return typeof window !== 'undefined' ? window.location.search : '';
}

function writeBrowserSearch(nextSearch: string): void {
    if (typeof window === 'undefined') return;
    const currentRelative = window.location.pathname + window.location.search + window.location.hash;
    const nextRelative =
        window.location.pathname + (nextSearch ? `?${nextSearch}` : '') + window.location.hash;
    if (nextRelative !== currentRelative) {
        window.history.replaceState(null, '', nextRelative);
    }
}

export const useFoodStore = defineStore('food', () => {
    const selectedFoods = ref<Food[]>([]);
    const groupAName = ref('');
    const compareFoods = ref<Food[]>([]);
    const groupBName = ref('');
    const isComparing = ref(false);
    const activeSlot = ref<GroupSlot>('a');

    const targetKcal = ref(DEFAULT_TARGET_KCAL);
    const targets = ref(createDefaultTargets());

    function restoreFromUrl(search: string) {
        const restored = parseUrlSearchParams(search, getFoodById);
        selectedFoods.value = restored.foods;
        groupAName.value = restored.nameA;
        compareFoods.value = restored.foodsB;
        groupBName.value = restored.nameB;
        isComparing.value = restored.isComparing;
        activeSlot.value = 'a';
        targetKcal.value = restored.targetKcal;
        targets.value = restored.targets;
    }

    const initialSearch = readBrowserSearch();
    if (initialSearch) {
        restoreFromUrl(initialSearch);
    }

    function getUrlStateInput() {
        return {
            foodIds: selectedFoods.value.map((f) => f.id),
            nameA: groupAName.value,
            foodIdsB: compareFoods.value.map((f) => f.id),
            nameB: groupBName.value,
            isComparing: isComparing.value,
            targetKcal: targetKcal.value,
            targets: targets.value,
        };
    }

    function syncToUrl() {
        if (typeof window === 'undefined') return;
        const nextSearch = applyUrlSearchParams(window.location.search, getUrlStateInput());
        writeBrowserSearch(nextSearch);
    }

    watch(
        [selectedFoods, groupAName, compareFoods, groupBName, isComparing, targetKcal, targets],
        () => {
            syncToUrl();
        },
        { deep: true }
    );

    const portions = computed(() => {
        return calculatePortions(selectedFoods.value, targetKcal.value);
    });

    const totals = computed(() => {
        return calculateTotalNutrition(portions.value);
    });

    const comparePortions = computed(() => {
        return calculatePortions(compareFoods.value, targetKcal.value);
    });

    const compareTotals = computed(() => {
        return calculateTotalNutrition(comparePortions.value);
    });

    function getSlotRef(slot: GroupSlot) {
        return slot === 'a' ? selectedFoods : compareFoods;
    }

    function getSlotNameRef(slot: GroupSlot) {
        return slot === 'a' ? groupAName : groupBName;
    }

    function addFoodToSlot(slot: GroupSlot, food: Food) {
        const list = getSlotRef(slot);
        if (list.value.some((f) => f.id === food.id)) {
            return;
        }
        list.value.push(food);
    }

    function addFood(food: Food) {
        const slot: GroupSlot = isComparing.value ? activeSlot.value : 'a';
        addFoodToSlot(slot, food);
    }

    function removeFoodFromSlot(slot: GroupSlot, foodId: string) {
        const list = getSlotRef(slot);
        list.value = list.value.filter((f) => f.id !== foodId);
    }

    function removeFood(foodId: string) {
        removeFoodFromSlot('a', foodId);
    }

    function setGroupName(slot: GroupSlot, name: string) {
        getSlotNameRef(slot).value = name;
    }

    function loadGroupIntoSlot(slot: GroupSlot, foodIds: readonly string[], name?: string) {
        const resolved: Food[] = [];
        const seen = new Set<string>();
        for (const id of foodIds) {
            if (seen.has(id)) continue;
            seen.add(id);
            const food = getFoodById(id);
            if (food) {
                resolved.push(food);
            }
        }
        getSlotRef(slot).value = resolved;
        if (name !== undefined) {
            getSlotNameRef(slot).value = name;
        }
    }

    function clearSlot(slot: GroupSlot) {
        getSlotRef(slot).value = [];
        getSlotNameRef(slot).value = '';
    }

    function setActiveSlot(slot: GroupSlot) {
        activeSlot.value = slot;
    }

    function startCompare() {
        isComparing.value = true;
        if (compareFoods.value.length === 0) {
            activeSlot.value = 'b';
        }
    }

    function stopCompare() {
        isComparing.value = false;
        activeSlot.value = 'a';
        compareFoods.value = [];
        groupBName.value = '';
    }

    function swapGroups() {
        const prevFoodsA = selectedFoods.value;
        const prevNameA = groupAName.value;
        selectedFoods.value = compareFoods.value;
        groupAName.value = groupBName.value;
        compareFoods.value = prevFoodsA;
        groupBName.value = prevNameA;
    }

    function setTarget(kcal: number) {
        targetKcal.value = kcal;
    }

    function setNutrientTarget(nutrient: TrackedNutrientKey, min: number, max: number) {
        if (targets.value[nutrient]) {
            targets.value[nutrient].min = min;
            targets.value[nutrient].max = max;
        }
    }

    function getShareUrl(): string {
        if (typeof window === 'undefined') return '';
        return buildShareUrl(window.location.href, getUrlStateInput());
    }

    return {
        selectedFoods,
        groupAName,
        compareFoods,
        groupBName,
        isComparing,
        activeSlot,
        targetKcal,
        portions,
        totals,
        comparePortions,
        compareTotals,
        targets,
        addFood,
        addFoodToSlot,
        removeFood,
        removeFoodFromSlot,
        setGroupName,
        loadGroupIntoSlot,
        clearSlot,
        setActiveSlot,
        startCompare,
        stopCompare,
        swapGroups,
        setTarget,
        setNutrientTarget,
        restoreFromUrl,
        getShareUrl,
    };
});
