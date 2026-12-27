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

    // Official adult reference targets for a 2000 kcal diet:
    // - Macros: National Academies (IOM) AMDRs & Dietary Guidelines for Americans (DGA)
    // - Micros: FDA Daily Values (DV) / IOM RDA/AI as min, IOM Tolerable Upper Intake Level (UL) or CDRR/DV as max
    const targets = ref({
        protein: { min: 50, max: 175 },      // AMDR 10%–35% of 2000 kcal (RDA baseline: 0.8 g/kg)
        carbs: { min: 225, max: 325 },       // AMDR 45%–65% of 2000 kcal
        fat: { min: 44, max: 78 },           // AMDR 20%–35% of 2000 kcal (FDA DV: 78 g)
        fiber: { min: 28, max: 50 },         // FDA DV / DGA: 28 g (14 g/1000 kcal; no official UL)
        sugar: { min: 0, max: 50 },          // DGA / FDA DV cap for added sugars (<10% kcal; dataset tracks total sugars)
        saturatedFat: { min: 0, max: 20 },   // FDA DV (<10% kcal)
        sodium: { min: 0, max: 2300 },       // DGA / FDA DV / IOM CDRR upper limit (mg)
        potassium: { min: 3400, max: 4700 }, // IOM adult AI (2600F/3400M mg) to FDA DV (4700 mg; no food UL)
        vitaminA: { min: 900, max: 3000 },   // FDA DV / male RDA (700F/900M) to IOM UL (mcg RAE)
        vitaminC: { min: 90, max: 2000 },    // FDA DV / male RDA (75F/90M) to IOM UL (mg)
        calcium: { min: 1000, max: 2500 },   // Adult 19–50 RDA (1000 mg; FDA DV 1300) to IOM UL (2500 mg)
        iron: { min: 18, max: 45 },          // FDA DV / female 19–50 RDA (8M/18F mg) to IOM UL (mg)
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
