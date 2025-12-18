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

    const targets = ref({
        protein: { min: 150, max: 200 },
        carbs: { min: 200, max: 300 },
        fat: { min: 50, max: 80 },
        fiber: { min: 30, max: 50 },
        sugar: { min: 0, max: 30 },
        saturatedFat: { min: 0, max: 20 },
        sodium: { min: 0, max: 2300 },
        potassium: { min: 3500, max: 4700 },
        vitaminA: { min: 700, max: 900 }, // RAE mcg
        vitaminC: { min: 75, max: 90 },   // mg
        calcium: { min: 1000, max: 2500 },// mg
        iron: { min: 8, max: 18 },        // mg
    });

    function setNutrientTarget(nutrient: keyof typeof targets.value, min: number, max: number) {
        if (targets.value[nutrient]) {
            targets.value[nutrient].min = min;
            targets.value[nutrient].max = max;
        }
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
        setNutrientTarget
    };
});
