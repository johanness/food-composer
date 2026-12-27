<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { searchFoods } from '../services/searchService';
import { useFoodStore } from '../stores/foodStore';
import { useSavedGroupsStore } from '../stores/savedGroupsStore';
import type { Food } from '../types';
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';

const query = ref('');
const results = ref<Food[]>([]);
const store = useFoodStore();
const savedGroupsStore = useSavedGroupsStore();
const isOpen = ref(false);

const activeLabel = computed(() => {
  if (!store.isComparing) return '';
  if (store.activeSlot === 'a') {
    const matched = savedGroupsStore.findMatchingGroup(store.selectedFoods.map((f) => f.id));
    return store.groupAName.trim() || matched?.name || 'Group A';
  }
  const matched = savedGroupsStore.findMatchingGroup(store.compareFoods.map((f) => f.id));
  return store.groupBName.trim() || matched?.name || 'Group B';
});

const placeholderText = computed(() => {
  if (store.isComparing) {
    return `Search foods to add to ${activeLabel.value}...`;
  }
  return "Search for foods (e.g. 'Chicken', 'Oats')...";
});

watch(query, (newVal) => {
  if (newVal.trim() === '') {
    results.value = [];
    isOpen.value = false;
    return;
  }
  results.value = searchFoods(newVal).slice(0, 50);
  isOpen.value = true;
});

function selectFood(food: Food) {
  store.addFood(food);
  query.value = '';
  isOpen.value = false;
}
</script>

<template>
  <div class="relative w-full mx-auto z-30 space-y-2">
    <div class="relative group">
      <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <MagnifyingGlassIcon class="h-6 w-6 text-gray-400 dark:text-gray-500 group-focus-within:text-emerald-500 transition-colors" />
      </div>
      <input
        v-model="query"
        type="text"
        class="block w-full pl-12 py-5 border-2 border-gray-200 dark:border-transparent rounded-2xl leading-5 bg-white dark:bg-neutral-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500/50 focus:bg-white dark:focus:bg-neutral-900 text-lg shadow-md dark:shadow-xl transition-all duration-200"
        :class="store.isComparing ? 'pr-44' : 'pr-4'"
        :placeholder="placeholderText"
      />

      <div
        v-if="store.isComparing"
        class="absolute inset-y-0 right-2 flex items-center gap-1"
      >
        <button
          type="button"
          @click="store.setActiveSlot('a')"
          class="px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors"
          :class="store.activeSlot === 'a'
            ? 'bg-emerald-600 text-white'
            : 'bg-gray-100 dark:bg-neutral-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600'"
        >
          + Group A
        </button>
        <button
          type="button"
          @click="store.setActiveSlot('b')"
          class="px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors"
          :class="store.activeSlot === 'b'
            ? 'bg-cyan-600 text-white'
            : 'bg-gray-100 dark:bg-neutral-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-neutral-600'"
        >
          + Group B
        </button>
      </div>
    </div>

    <ul
      v-if="isOpen && results.length > 0"
      class="absolute mt-2 w-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-xl shadow-xl dark:shadow-2xl max-h-80 overflow-auto py-2 text-base ring-1 ring-black/5 focus:outline-none sm:text-sm custom-scrollbar z-30"
    >
      <li
        v-for="food in results"
        :key="food.id"
        @click="selectFood(food)"
        class="cursor-pointer select-none relative py-4 pl-4 pr-4 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors duration-150 group border-b border-gray-100 dark:border-neutral-800 last:border-none"
      >
        <div class="flex justify-between items-center">
          <span class="block truncate font-medium text-lg text-gray-800 dark:text-gray-200">{{ food.name }}</span>
          <div class="flex flex-col items-end">
             <span class="text-sm font-medium text-emerald-600 dark:text-emerald-500">
                {{ food.nutrition.calories }} kcal
             </span>
             <span class="text-xs text-gray-500 dark:text-gray-600">per 100g</span>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.custom-shadow {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.15);
}
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
:global(.dark) .custom-scrollbar::-webkit-scrollbar-track {
  background: #262626;
}
:global(.dark) .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #525252;
}
:global(.dark) .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #737373;
}
</style>
