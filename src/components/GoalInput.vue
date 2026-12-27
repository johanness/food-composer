<script setup lang="ts">
import { useFoodStore } from '../stores/foodStore';
import { ref } from 'vue';
import { XMarkIcon } from '@heroicons/vue/24/solid';

const store = useFoodStore();
const emit = defineEmits(['close']);

const nutrients = [
    { key: 'protein', label: 'Protein (g)' },
    { key: 'carbs', label: 'Carbs (g)' },
    { key: 'fat', label: 'Fat (g)' },
    { key: 'fiber', label: 'Fiber (g)' },
    { key: 'sugar', label: 'Sugar (g)' },
    { key: 'saturatedFat', label: 'Sat. Fat (g)' },
    { key: 'sodium', label: 'Sodium (mg)' },
    { key: 'potassium', label: 'Potassium (mg)' },
    { key: 'vitaminA', label: 'Vit A (mcg)' },
    { key: 'vitaminC', label: 'Vit C (mg)' },
    { key: 'calcium', label: 'Calcium (mg)' },
    { key: 'iron', label: 'Iron (mg)' },
] as const;

</script>

<template>
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-6 shadow-2xl max-w-2xl w-full mx-auto relative transition-colors duration-200">
        <button 
            @click="$emit('close')"
            class="absolute top-4 right-4 text-gray-400 hover:text-gray-700 dark:text-neutral-500 dark:hover:text-white transition-colors"
        >
            <XMarkIcon class="w-6 h-6" />
        </button>

        <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">Nutritional Targets</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
                v-for="nutrient in nutrients" 
                :key="nutrient.key"
                class="space-y-2"
            >
                <label class="text-sm font-medium text-gray-600 dark:text-neutral-400 block">{{ nutrient.label }}</label>
                <div class="flex items-center space-x-2">
                    <div class="relative flex-1">
                        <input 
                            type="number" 
                            v-model.number="store.targets[nutrient.key].min"
                            class="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all placeholder-gray-400 dark:placeholder-neutral-600 text-sm"
                            placeholder="Min"
                        />
                        <span class="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 dark:text-neutral-500">Min</span>
                    </div>
                    <span class="text-gray-400 dark:text-neutral-600">-</span>
                    <div class="relative flex-1">
                        <input 
                            type="number" 
                            v-model.number="store.targets[nutrient.key].max"
                            class="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all placeholder-gray-400 dark:placeholder-neutral-600 text-sm"
                            placeholder="Max"
                        />
                        <span class="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 dark:text-neutral-500">Max</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
