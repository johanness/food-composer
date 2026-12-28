<script setup lang="ts">
import { computed, nextTick, onBeforeUpdate, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  getFoodGroups,
  getMatchedAliases,
  searchFoods,
  type SearchSortMode,
} from '../services/searchService';
import { useFoodStore } from '../stores/foodStore';
import { useSavedGroupsStore } from '../stores/savedGroupsStore';
import type { Food } from '../types';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/vue/24/outline';

const MAX_DISPLAY_RESULTS = 50;

const containerRef = ref<HTMLElement | null>(null);
const optionRefs = ref<HTMLElement[]>([]);
const query = ref('');
const selectedGroup = ref('');
const sortMode = ref<SearchSortMode>('relevance');
const allMatches = ref<Food[]>([]);
const isOpen = ref(false);
const highlightedIndex = ref(0);

const store = useFoodStore();
const savedGroupsStore = useSavedGroupsStore();
const foodGroups = getFoodGroups();

const results = computed(() => allMatches.value.slice(0, MAX_DISPLAY_RESULTS));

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
    return `Search foods, aliases (e.g. tofu), or categories for ${activeLabel.value}...`;
  }
  return "Search foods (e.g. 'Chicken', 'Tofu', 'Oats')...";
});

function refreshResults(openDropdown = true) {
  const hasQuery = query.value.trim() !== '';
  const hasGroup = selectedGroup.value !== '';

  if (!hasQuery && !hasGroup) {
    allMatches.value = [];
    isOpen.value = false;
    highlightedIndex.value = 0;
    return;
  }

  allMatches.value = searchFoods(query.value, {
    group: selectedGroup.value || undefined,
    sort: sortMode.value,
  });
  highlightedIndex.value = 0;
  if (openDropdown) {
    isOpen.value = true;
  }
}

watch([query, selectedGroup, sortMode], () => {
  refreshResults(true);
});

function selectFood(food: Food) {
  store.addFood(food);
  query.value = '';
  highlightedIndex.value = 0;
  if (!selectedGroup.value) {
    isOpen.value = false;
  } else {
    refreshResults(true);
  }
}

function clearSearch() {
  query.value = '';
  selectedGroup.value = '';
  sortMode.value = 'relevance';
  allMatches.value = [];
  isOpen.value = false;
  highlightedIndex.value = 0;
}

function handleFocus() {
  if (query.value.trim() !== '' || selectedGroup.value !== '') {
    refreshResults(true);
  }
}

function scrollHighlightedIntoView() {
  nextTick(() => {
    const el = optionRefs.value[highlightedIndex.value];
    el?.scrollIntoView?.({ block: 'nearest' });
  });
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    isOpen.value = false;
    return;
  }

  if (!isOpen.value && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    if (query.value.trim() !== '' || selectedGroup.value !== '') {
      refreshResults(true);
    }
    return;
  }

  if (!isOpen.value || results.value.length === 0) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    highlightedIndex.value = (highlightedIndex.value + 1) % results.value.length;
    scrollHighlightedIntoView();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    highlightedIndex.value =
      (highlightedIndex.value - 1 + results.value.length) % results.value.length;
    scrollHighlightedIntoView();
  } else if (event.key === 'Enter') {
    const target = results.value[highlightedIndex.value];
    if (target) {
      event.preventDefault();
      selectFood(target);
    }
  }
}

function handleDocumentMouseDown(event: MouseEvent) {
  if (!containerRef.value) return;
  if (!containerRef.value.contains(event.target as Node)) {
    isOpen.value = false;
  }
}

function getDisplayAliases(food: Food): string[] {
  return getMatchedAliases(food, query.value);
}

onBeforeUpdate(() => {
  optionRefs.value = [];
});

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentMouseDown);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleDocumentMouseDown);
});
</script>

<template>
  <div ref="containerRef" class="relative w-full mx-auto z-30 space-y-2">
    <div class="relative group">
      <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <MagnifyingGlassIcon class="h-6 w-6 text-gray-400 dark:text-gray-500 group-focus-within:text-emerald-500 transition-colors" />
      </div>
      <input
        v-model="query"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="isOpen"
        class="block w-full pl-12 py-5 border-2 border-gray-200 dark:border-transparent rounded-2xl leading-5 bg-white dark:bg-neutral-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500/50 focus:bg-white dark:focus:bg-neutral-900 text-lg shadow-md dark:shadow-xl transition-all duration-200"
        :class="store.isComparing ? 'pr-60' : 'pr-12'"
        :placeholder="placeholderText"
        @focus="handleFocus"
        @keydown="handleKeydown"
      />

      <div class="absolute inset-y-0 right-2 flex items-center gap-1.5">
        <button
          v-if="query || selectedGroup || sortMode !== 'relevance'"
          type="button"
          @click="clearSearch"
          title="Clear search"
          aria-label="Clear search"
          class="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-500 dark:hover:text-gray-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <XMarkIcon class="h-5 w-5" />
        </button>

        <template v-if="store.isComparing">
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
        </template>
      </div>
    </div>

    <div
      v-if="isOpen"
      class="absolute mt-2 w-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-xl shadow-xl dark:shadow-2xl overflow-hidden ring-1 ring-black/5 z-30"
    >
      <!-- Filter & Sort Bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-gray-50 dark:bg-neutral-800/80 border-b border-gray-200 dark:border-neutral-800 text-xs">
        <div class="flex flex-wrap items-center gap-2 min-w-0">
          <select
            v-model="selectedGroup"
            aria-label="Filter by food category"
            class="max-w-[14rem] rounded-lg border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-gray-200 px-2 py-1 focus:outline-none focus:border-emerald-500"
          >
            <option value="">All categories</option>
            <option v-for="group in foodGroups" :key="group" :value="group">
              {{ group }}
            </option>
          </select>

          <select
            v-model="sortMode"
            aria-label="Sort search results"
            class="rounded-lg border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-700 dark:text-gray-200 px-2 py-1 focus:outline-none focus:border-emerald-500"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="protein">Sort: Highest protein</option>
            <option value="calories-asc">Sort: Lowest kcal</option>
            <option value="calories-desc">Sort: Highest kcal</option>
          </select>
        </div>

        <span class="text-gray-500 dark:text-gray-400 shrink-0">
          {{ allMatches.length }} {{ allMatches.length === 1 ? 'match' : 'matches' }}
          <template v-if="allMatches.length > MAX_DISPLAY_RESULTS">
            (top {{ MAX_DISPLAY_RESULTS }})
          </template>
        </span>
      </div>

      <!-- Results List -->
      <ul
        v-if="results.length > 0"
        role="listbox"
        class="max-h-80 overflow-auto py-1 text-base sm:text-sm custom-scrollbar"
      >
        <li
          v-for="(food, index) in results"
          :key="food.id"
          :ref="(el) => { if (el) optionRefs[index] = el as HTMLElement; }"
          role="option"
          :aria-selected="index === highlightedIndex"
          @mouseenter="highlightedIndex = index"
          @click="selectFood(food)"
          class="cursor-pointer select-none relative py-3 px-4 transition-colors duration-100 border-b border-gray-100 dark:border-neutral-800 last:border-none"
          :class="index === highlightedIndex
            ? 'bg-emerald-50 dark:bg-emerald-950/40'
            : 'hover:bg-gray-50 dark:hover:bg-neutral-800'"
        >
          <div class="flex justify-between items-start gap-3">
            <div class="min-w-0 flex-1">
              <span class="block truncate font-medium text-base text-gray-800 dark:text-gray-100">
                {{ food.name }}
              </span>
              <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                <span v-if="food.group" class="truncate max-w-xs">{{ food.group }}</span>
                <span
                  v-if="getDisplayAliases(food).length > 0"
                  class="text-emerald-700 dark:text-emerald-400/90 truncate max-w-sm"
                >
                  aka {{ getDisplayAliases(food).join(', ') }}
                </span>
              </div>
            </div>
            <div class="flex flex-col items-end shrink-0">
              <span class="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                {{ food.nutrition.calories }} kcal
              </span>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ food.nutrition.protein }}g P · 100g
              </span>
            </div>
          </div>
        </li>
      </ul>

      <div v-else class="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
        No matching foods found. Try removing the category filter or adjusting your search.
      </div>
    </div>
  </div>
</template>

<style scoped>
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
