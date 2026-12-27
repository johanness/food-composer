<script setup lang="ts">
import { useFoodStore } from '../stores/foodStore';
import { useAutoAnimate } from '@formkit/auto-animate/vue';
import { XMarkIcon, ScaleIcon } from '@heroicons/vue/24/outline';

const store = useFoodStore();
const [parent] = useAutoAnimate();

function updateTarget(e: Event) {
  const customTarget = parseFloat((e.target as HTMLInputElement).value);
  if (!isNaN(customTarget)) {
    store.setTarget(customTarget);
  }
}

function formatNum(num: number | undefined, decimals = 0) {
    if (num === undefined) return 0;
    const factor = 10 ** decimals;
    return Math.round(num * factor) / factor;
}
</script>

<template>
  <div class="mt-8 space-y-8">
    <!-- Target Setting -->
    <div class="flex items-center justify-between p-4 bg-white dark:bg-neutral-800 rounded-xl shadow-sm dark:custom-shadow border border-gray-200 dark:border-neutral-700 transition-colors duration-200">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400">
          <ScaleIcon class="h-6 w-6" />
        </div>
        <div>
          <h2 class="text-sm font-medium text-gray-800 dark:text-gray-200">Daily Target</h2>
          <p class="text-xs text-gray-500">Auto-distributed</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <input
          type="number"
          :value="store.targetKcal"
          @input="updateTarget"
          class="w-24 text-right bg-transparent text-2xl font-bold text-gray-900 dark:text-white focus:outline-none border-b border-transparent focus:border-emerald-500 transition-colors"
        />
        <span class="text-sm text-gray-500 dark:text-gray-400 font-medium">kcal</span>
      </div>
    </div>

    <!-- Main List -->
    <div ref="parent" class="space-y-4">
      <div
        v-for="item in store.portions"
        :key="item.food.id"
        class="group relative bg-white dark:bg-neutral-800 rounded-2xl p-5 border border-gray-200 dark:border-neutral-700/50 shadow-sm dark:shadow-none hover:border-emerald-500/60 dark:hover:border-emerald-500/50 transition-all duration-300 hover:shadow-emerald-500/10 hover:shadow-lg"
      >
        <div class="flex justify-between items-start mb-4">
            <div>
                 <h3 class="text-lg font-semibold text-gray-900 dark:text-white tracking-tight">{{ item.food.name }}</h3>
                 <div class="text-xs text-gray-500 mt-1 space-x-2">
                    <span class="px-2 py-0.5 bg-gray-100 dark:bg-neutral-700 rounded text-gray-600 dark:text-gray-400">{{ item.food.group || 'Food' }}</span>
                    <span>{{ item.food.nutrition.calories }} kcal/100g</span>
                 </div>
            </div>
            <button 
                @click="store.removeFood(item.food.id)"
                class="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors p-1"
            >
                <XMarkIcon class="h-5 w-5" />
            </button>
        </div>

        <div class="flex items-end justify-between border-t border-gray-100 dark:border-neutral-700 pt-4">
            <div class="text-gray-500 dark:text-neutral-400 text-sm">
                Allocated Portion
            </div>
            <div class="text-right">
                <div class="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                    {{ item.weight }}<span class="text-lg text-emerald-700 dark:text-emerald-600 font-medium lowercase ml-1">g</span>
                </div>
                <div class="text-xs text-gray-500 dark:text-neutral-500 font-mono mt-1">
                    = {{ Math.round(item.totalCalories) }} kcal
                </div>
            </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="store.portions.length === 0" class="text-center py-12 text-gray-400 dark:text-neutral-600">
        <p class="text-lg font-medium">Your plate is empty</p>
        <p class="text-sm mt-1">Search for food above to start composing</p>
    </div>

    <!-- Dashboard Summary -->
    <div v-if="store.portions.length > 0" class="mt-8 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shadow-sm dark:shadow-none rounded-2xl overflow-hidden transition-colors duration-200">
        <div class="p-6 border-b border-gray-200 dark:border-neutral-800">
             <h3 class="text-gray-500 dark:text-neutral-400 text-sm font-medium uppercase tracking-wider mb-4">Main Macros</h3>
             <div class="grid grid-cols-4 gap-4">
                <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
                    <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Calories</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white">{{ formatNum(store.totals.calories) }}</div>
                </div>
                <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
                    <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Protein</div>
                    <div class="text-xl font-bold text-blue-600 dark:text-blue-400">{{ formatNum(store.totals.protein) }}<span class="text-xs ml-0.5">g</span></div>
                </div>
                <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
                    <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Carbs</div>
                    <div class="text-xl font-bold text-orange-600 dark:text-orange-400">{{ formatNum(store.totals.carbs) }}<span class="text-xs ml-0.5">g</span></div>
                </div>
                <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
                    <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Fat</div>
                    <div class="text-xl font-bold text-yellow-600 dark:text-yellow-400">{{ formatNum(store.totals.fat) }}<span class="text-xs ml-0.5">g</span></div>
                </div>
            </div>
        </div>

        <div class="p-6">
             <h3 class="text-gray-500 dark:text-neutral-400 text-sm font-medium uppercase tracking-wider mb-4">Micro-Nutrients & Detail</h3>
             <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                
                <div class="space-y-1">
                    <div class="text-gray-500 text-xs">Fiber</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.fiber) }}g</div>
                </div>
                 <div class="space-y-1">
                    <div class="text-gray-500 text-xs">Sugars</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.sugar) }}g</div>
                </div>
                 <div class="space-y-1">
                    <div class="text-gray-500 text-xs">Sat. Fat</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.saturatedFat) }}g</div>
                </div>
                 <div class="space-y-1">
                    <div class="text-gray-500 text-xs">MUFA / PUFA</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.monounsaturatedFat) }}g / {{ formatNum(store.totals.polyunsaturatedFat) }}g</div>
                </div>

                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Sodium</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.sodium) }}mg</div>
                </div>
                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Potassium</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.potassium) }}mg</div>
                </div>
                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Calcium</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.calcium) }}mg</div>
                </div>
                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Iron</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.iron, 1) }}mg</div>
                </div>

                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Magnesium</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.magnesium) }}mg</div>
                </div>
                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Zinc</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.zinc, 1) }}mg</div>
                </div>
                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Vitamin D</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.vitaminD, 1) }}µg</div>
                </div>
                 <div class="space-y-1 pt-4">
                    <div class="text-gray-500 text-xs">Vitamin B12</div>
                    <div class="font-medium text-gray-800 dark:text-gray-200">{{ formatNum(store.totals.vitaminB12, 1) }}µg</div>
                </div>
             </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
.custom-shadow {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.15);
}
</style>
