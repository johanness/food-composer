<script setup lang="ts">
import { useFoodStore } from '../stores/foodStore';
import { computed } from 'vue';

const store = useFoodStore();

const nutrients = [
    { key: 'protein', label: 'Protein', unit: 'g' },
    { key: 'carbs', label: 'Carbs', unit: 'g' },
    { key: 'fat', label: 'Fat', unit: 'g' },
    { key: 'fiber', label: 'Fiber', unit: 'g' },
    { key: 'sugar', label: 'Sugar', unit: 'g' },
    { key: 'saturatedFat', label: 'Sat. Fat', unit: 'g' },
    { key: 'sodium', label: 'Sodium', unit: 'mg' },
    { key: 'potassium', label: 'Potassium', unit: 'mg' },
    { key: 'vitaminA', label: 'Vit A', unit: 'µg' },
    { key: 'vitaminC', label: 'Vit C', unit: 'mg' },
    { key: 'calcium', label: 'Calcium', unit: 'mg' },
    { key: 'iron', label: 'Iron', unit: 'mg' },
] as const;

function getStatusColor(current: number, min: number, max: number) {
    if (current < min) return 'bg-yellow-500'; // Too low
    if (current > max) return 'bg-red-500';    // Too high
    return 'bg-emerald-500';                   // Just right
}

function getProgressWidth(current: number, max: number) {
    // scale relative to max * 1.2 to give some breathing room
    const limit = max * 1.2 || 100; 
    const percentage = (current / limit) * 100;
    return Math.min(percentage, 100);
}

function formatNum(num: number) {
    return Math.round(num);
}
</script>

<template>
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-6 shadow-sm transition-colors duration-200">
        <h3 class="text-gray-500 dark:text-neutral-400 text-sm font-medium uppercase tracking-wider mb-6">Target Verification</h3>
        
        <div class="space-y-6">
            <div v-for="n in nutrients" :key="n.key" class="space-y-2">
                <div class="flex justify-between items-end text-sm">
                    <span class="font-medium text-gray-700 dark:text-gray-300">{{ n.label }}</span>
                    <div class="text-right">
                        <span :class="{
                            'text-yellow-600 dark:text-yellow-500': store.totals[n.key] < store.targets[n.key].min,
                            'text-emerald-600 dark:text-emerald-500': store.totals[n.key] >= store.targets[n.key].min && store.totals[n.key] <= store.targets[n.key].max,
                            'text-red-600 dark:text-red-500': store.totals[n.key] > store.targets[n.key].max
                        }">
                            {{ formatNum(store.totals[n.key]) }}
                        </span>
                        <span class="text-gray-400 dark:text-gray-600 text-xs ml-1">
                            / {{ store.targets[n.key].min }}-{{ store.targets[n.key].max }}{{ n.unit }}
                        </span>
                    </div>
                </div>

                <!-- Progress Bar Container -->
                <div class="h-3 bg-gray-200 dark:bg-neutral-800 rounded-full overflow-hidden relative">
                    <!-- Min Marker -->
                    <div 
                        class="absolute top-0 bottom-0 w-0.5 bg-gray-400 dark:bg-neutral-600 z-10"
                        :style="{ left: `${(store.targets[n.key].min / (store.targets[n.key].max * 1.2)) * 100}%` }"
                    ></div>
                    
                    <!-- Max Marker -->
                    <div 
                        class="absolute top-0 bottom-0 w-0.5 bg-gray-400 dark:bg-neutral-600 z-10"
                        :style="{ left: `${(store.targets[n.key].max / (store.targets[n.key].max * 1.2)) * 100}%` }"
                    ></div>

                    <!-- Fill -->
                    <div 
                        class="h-full transition-all duration-500 ease-out rounded-full"
                        :class="getStatusColor(store.totals[n.key], store.targets[n.key].min, store.targets[n.key].max)"
                        :style="{ width: `${getProgressWidth(store.totals[n.key], store.targets[n.key].max)}%` }"
                    ></div>
                </div>
            </div>
        </div>
    </div>
</template>
