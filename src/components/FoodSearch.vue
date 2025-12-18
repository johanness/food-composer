<script setup lang="ts">
import { ref, watch } from 'vue';
import { searchFoods } from '../services/searchService';
import { useFoodStore } from '../stores/foodStore';
import type { Food } from '../types';
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';

const query = ref('');
const results = ref<Food[]>([]);
const store = useFoodStore();
const isOpen = ref(false);

watch(query, (newVal) => {
  if (newVal.trim() === '') {
    results.value = [];
    isOpen.value = false;
    return;
  }
  results.value = searchFoods(newVal);
  isOpen.value = true;
});

function selectFood(food: Food) {
  store.addFood(food);
  query.value = '';
  isOpen.value = false;
}
</script>

<template>
  <div class="relative w-full max-w-xl mx-auto z-50">
    <div class="relative">
      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <MagnifyingGlassIcon class="h-5 w-5 text-gray-400" />
      </div>
      <input
        v-model="query"
        type="text"
        class="block w-full pl-10 pr-3 py-4 border-none rounded-xl leading-5 bg-neutral-800 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:text-sm custom-shadow transition-all duration-200"
        placeholder="Search for foods (e.g. 'Chicken', 'Oats')..."
      />
    </div>

    <ul
      v-if="isOpen && results.length > 0"
      class="absolute mt-2 w-full bg-neutral-800 rounded-xl shadow-2xl max-h-60 overflow-auto py-1 text-base ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm custom-scrollbar"
    >
      <li
        v-for="food in results"
        :key="food.id"
        @click="selectFood(food)"
        class="cursor-pointer select-none relative py-3 pl-3 pr-9 hover:bg-neutral-700 transition-colors duration-150 group"
      >
        <div class="flex justify-between items-center">
          <span class="block truncate font-medium text-gray-200">{{ food.name }}</span>
          <span class="text-xs text-gray-500 group-hover:text-emerald-400">
            {{ food.nutrition.calories }} kcal/100g
          </span>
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
  background: #262626; 
  border-radius: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #525252; 
  border-radius: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #737373; 
}
</style>
