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
    const targetKcal = ref(DEFAULT_TARGET_KCAL);
    const targets = ref(createDefaultTargets());

    function restoreFromUrl(search: string) {
        const restored = parseUrlSearchParams(search, getFoodById);
        selectedFoods.value = restored.foods;
        targetKcal.value = restored.targetKcal;
        targets.value = restored.targets;
    }

    const initialSearch = readBrowserSearch();
    if (initialSearch) {
        restoreFromUrl(initialSearch);
    }

    function syncToUrl() {
        if (typeof window === 'undefined') return;
        const nextSearch = applyUrlSearchParams(window.location.search, {
            foodIds: selectedFoods.value.map((f) => f.id),
            targetKcal: targetKcal.value,
            targets: targets.value,
        });
        writeBrowserSearch(nextSearch);
    }

    watch(
        [selectedFoods, targetKcal, targets],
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

    function addFood(food: Food) {
        if (selectedFoods.value.some(f => f.id === food.id)) {
            return; // Prevent duplicates for now
        }
        selectedFoods.value.push(food);
    }

    function removeFood(foodId: string) {
        selectedFoods.value = selectedFoods.value.filter(f => f.id !== foodId);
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
        return buildShareUrl(window.location.href, {
            foodIds: selectedFoods.value.map((f) => f.id),
            targetKcal: targetKcal.value,
            targets: targets.value,
        });
    }

    return {
        selectedFoods,
        targetKcal,
        portions,
        totals,
        targets,
        addFood,
        removeFood,
        setTarget,
        setNutrientTarget,
        restoreFromUrl,
        getShareUrl,
    };
});
