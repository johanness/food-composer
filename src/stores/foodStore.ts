import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Food } from '../types';
import { calculatePortions, calculateTotalNutrition } from '../services/calculator';

export const useFoodStore = defineStore('food', () => {
    const selectedFoods = ref<Food[]>([]);
    const targetKcal = ref(2000);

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

    return {
        selectedFoods,
        targetKcal,
        portions,
        totals,
        addFood,
        removeFood,
        setTarget
    };
});
