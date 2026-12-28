<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { useFoodStore } from '../stores/foodStore';
import { useThemeStore } from '../stores/themeStore';
import { useSavedGroupsStore } from '../stores/savedGroupsStore';
import { ScaleIcon, ArrowsRightLeftIcon, XMarkIcon, ShareIcon, CheckIcon } from '@heroicons/vue/24/outline';
import { getNutrientRating } from '../services/nutrientRating';
import type { TrackedNutrientKey } from '../constants/nutrients';
import type { Nutrition } from '../types';
import GroupPanel from './GroupPanel.vue';

const store = useFoodStore();
const themeStore = useThemeStore();
const savedGroupsStore = useSavedGroupsStore();

const copied = ref(false);
let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

function fallbackCopyText(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}

async function sharePlate() {
  const url = store.getShareUrl();
  if (!url) return;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else if (!fallbackCopyText(url)) {
      return;
    }
  } catch {
    if (!fallbackCopyText(url)) {
      return;
    }
  }

  copied.value = true;
  if (copyResetTimer !== undefined) {
    clearTimeout(copyResetTimer);
  }
  copyResetTimer = setTimeout(() => {
    copied.value = false;
  }, 2000);
}

onUnmounted(() => {
  if (copyResetTimer !== undefined) {
    clearTimeout(copyResetTimer);
  }
});

interface MicroMetric {
  key: keyof Nutrition;
  label: string;
  unit: string;
  decimals?: number;
}

const MICRO_METRICS: readonly MicroMetric[] = [
  { key: 'fiber', label: 'Fiber', unit: 'g' },
  { key: 'sugar', label: 'Sugars', unit: 'g' },
  { key: 'saturatedFat', label: 'Sat. Fat', unit: 'g' },
  { key: 'monounsaturatedFat', label: 'MUFA', unit: 'g' },
  { key: 'polyunsaturatedFat', label: 'PUFA', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'potassium', label: 'Potassium', unit: 'mg' },
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Iron', unit: 'mg', decimals: 1 },
  { key: 'magnesium', label: 'Magnesium', unit: 'mg' },
  { key: 'zinc', label: 'Zinc', unit: 'mg', decimals: 1 },
  { key: 'vitaminD', label: 'Vitamin D', unit: 'µg', decimals: 1 },
  { key: 'vitaminB12', label: 'Vitamin B12', unit: 'µg', decimals: 1 },
];

const groupALabel = computed(() => {
  const matched = savedGroupsStore.findMatchingGroup(store.selectedFoods.map((f) => f.id));
  return store.groupAName.trim() || matched?.name || 'Group A';
});

const groupBLabel = computed(() => {
  const matched = savedGroupsStore.findMatchingGroup(store.compareFoods.map((f) => f.id));
  return store.groupBName.trim() || matched?.name || 'Group B';
});

const hasAnyFood = computed(
  () => store.portions.length > 0 || (store.isComparing && store.comparePortions.length > 0)
);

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

function formatDelta(a: number | undefined, b: number | undefined, unit = '', decimals = 0): string {
  const diff = formatNum((b ?? 0) - (a ?? 0), decimals);
  if (diff === 0) return `0${unit}`;
  return `${diff > 0 ? '+' : ''}${diff}${unit}`;
}

function getMacroTextColor(
  totals: Nutrition,
  key: Extract<TrackedNutrientKey, 'protein' | 'carbs' | 'fat'>
): string {
  const current = totals[key] ?? 0;
  const { min, max } = store.targets[key];
  const rating = getNutrientRating(current, min, max, 'strict');
  return themeStore.isDark ? rating.textColorDark : rating.textColorLight;
}
</script>

<template>
  <div class="mt-6 space-y-6">
    <!-- Target Setting + Compare Controls -->
    <div class="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-neutral-800 rounded-xl shadow-sm dark:custom-shadow border border-gray-200 dark:border-neutral-700 transition-colors duration-200">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400">
          <ScaleIcon class="h-6 w-6" />
        </div>
        <div>
          <h2 class="text-sm font-medium text-gray-800 dark:text-gray-200">Daily Target</h2>
          <p class="text-xs text-gray-500">Auto-distributed per group</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-3 sm:gap-4 ml-auto">
        <div class="flex items-center space-x-2">
          <input
            type="number"
            min="0"
            :value="store.targetKcal"
            @input="updateTarget"
            aria-label="Daily calorie target"
            class="kcal-input w-28 pr-1.5 text-right bg-transparent text-2xl font-bold text-gray-900 dark:text-white focus:outline-none border-b border-transparent focus:border-emerald-500 transition-colors"
          />
          <span class="text-sm text-gray-500 dark:text-gray-400 font-medium">kcal</span>
        </div>

        <div class="hidden sm:block h-6 w-px bg-gray-200 dark:bg-neutral-700"></div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            v-if="!store.isComparing"
            type="button"
            @click="store.startCompare()"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
          >
            <ArrowsRightLeftIcon class="w-4 h-4" />
            <span>Compare</span>
          </button>
          <template v-else>
            <button
              type="button"
              @click="store.swapGroups()"
              title="Swap Group A and Group B"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-700 transition-colors"
            >
              <ArrowsRightLeftIcon class="w-3.5 h-3.5" />
              <span>Swap</span>
            </button>
            <button
              type="button"
              @click="store.stopCompare()"
              title="Exit comparison mode"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-neutral-700 text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-neutral-700 transition-colors"
            >
              <XMarkIcon class="w-3.5 h-3.5" />
              <span>Exit Compare</span>
            </button>
          </template>

          <button
            v-if="hasAnyFood"
            type="button"
            @click="sharePlate()"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
            :class="copied
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/40'
              : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm'"
            :title="copied ? 'Shareable link copied!' : 'Copy shareable link'"
            :aria-label="copied ? 'Shareable link copied' : 'Share plate'"
          >
            <CheckIcon v-if="copied" class="w-4 h-4" />
            <ShareIcon v-else class="w-4 h-4" />
            <span>{{ copied ? 'Copied!' : 'Share' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Food Group(s) -->
    <div
      :class="store.isComparing ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : ''"
    >
      <GroupPanel
        slot-key="a"
        :portions="store.portions"
        :name="store.groupAName"
        :is-comparing="store.isComparing"
        :is-active="store.activeSlot === 'a'"
      />

      <GroupPanel
        v-if="store.isComparing"
        slot-key="b"
        :portions="store.comparePortions"
        :name="store.groupBName"
        :is-comparing="true"
        :is-active="store.activeSlot === 'b'"
      />
    </div>

    <!-- Dashboard Summary -->
    <div
      v-if="hasAnyFood"
      class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shadow-sm dark:shadow-none rounded-2xl overflow-hidden transition-colors duration-200"
    >
      <div class="p-6 border-b border-gray-200 dark:border-neutral-800">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 class="text-gray-500 dark:text-neutral-400 text-sm font-medium uppercase tracking-wider">
            {{ store.isComparing ? 'Main Macros Comparison' : 'Main Macros' }}
          </h3>
          <div v-if="store.isComparing" class="flex items-center gap-3 text-xs">
            <span class="font-semibold text-emerald-600 dark:text-emerald-400">A: {{ groupALabel }}</span>
            <span class="text-gray-400">vs</span>
            <span class="font-semibold text-cyan-600 dark:text-cyan-400">B: {{ groupBLabel }}</span>
          </div>
        </div>

        <!-- Single-plate macros -->
        <div v-if="!store.isComparing" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
            <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Calories</div>
            <div class="text-xl font-bold text-gray-900 dark:text-white">{{ formatNum(store.totals.calories) }}</div>
          </div>
          <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
            <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Protein</div>
            <div class="text-xl font-bold" :style="{ color: getMacroTextColor(store.totals, 'protein') }">{{ formatNum(store.totals.protein) }}<span class="text-xs ml-0.5">g</span></div>
          </div>
          <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
            <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Carbs</div>
            <div class="text-xl font-bold" :style="{ color: getMacroTextColor(store.totals, 'carbs') }">{{ formatNum(store.totals.carbs) }}<span class="text-xs ml-0.5">g</span></div>
          </div>
          <div class="bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl text-center">
            <div class="text-xs text-gray-500 dark:text-neutral-500 mb-1">Fat</div>
            <div class="text-xl font-bold" :style="{ color: getMacroTextColor(store.totals, 'fat') }">{{ formatNum(store.totals.fat) }}<span class="text-xs ml-0.5">g</span></div>
          </div>
        </div>

        <!-- Comparison macros -->
        <div v-else class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="bg-gray-50 dark:bg-neutral-800 p-3.5 rounded-xl space-y-1.5">
            <div class="text-xs text-gray-500 dark:text-neutral-400 text-center">Calories</div>
            <div class="flex items-baseline justify-between text-sm">
              <span class="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">A</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ formatNum(store.totals.calories) }}</span>
            </div>
            <div class="flex items-baseline justify-between text-sm">
              <span class="text-xs text-cyan-600 dark:text-cyan-400 font-semibold">B</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ formatNum(store.compareTotals.calories) }}</span>
            </div>
            <div class="pt-1 border-t border-gray-200 dark:border-neutral-700 flex justify-between text-[11px] text-gray-500">
              <span>Diff (B−A)</span>
              <span class="font-mono">{{ formatDelta(store.totals.calories, store.compareTotals.calories) }}</span>
            </div>
          </div>

          <div
            v-for="macro in ([
              { key: 'protein', label: 'Protein' },
              { key: 'carbs', label: 'Carbs' },
              { key: 'fat', label: 'Fat' },
            ] as const)"
            :key="macro.key"
            class="bg-gray-50 dark:bg-neutral-800 p-3.5 rounded-xl space-y-1.5"
          >
            <div class="text-xs text-gray-500 dark:text-neutral-400 text-center">{{ macro.label }}</div>
            <div class="flex items-baseline justify-between text-sm">
              <span class="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">A</span>
              <span class="font-bold" :style="{ color: getMacroTextColor(store.totals, macro.key) }">
                {{ formatNum(store.totals[macro.key]) }}g
              </span>
            </div>
            <div class="flex items-baseline justify-between text-sm">
              <span class="text-xs text-cyan-600 dark:text-cyan-400 font-semibold">B</span>
              <span class="font-bold" :style="{ color: getMacroTextColor(store.compareTotals, macro.key) }">
                {{ formatNum(store.compareTotals[macro.key]) }}g
              </span>
            </div>
            <div class="pt-1 border-t border-gray-200 dark:border-neutral-700 flex justify-between text-[11px] text-gray-500">
              <span>Diff (B−A)</span>
              <span class="font-mono">{{ formatDelta(store.totals[macro.key], store.compareTotals[macro.key], 'g') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Micro-Nutrients & Detail -->
      <div class="p-6">
        <h3 class="text-gray-500 dark:text-neutral-400 text-sm font-medium uppercase tracking-wider mb-4">
          Micro-Nutrients &amp; Detail
        </h3>

        <!-- Single-plate micros -->
        <div v-if="!store.isComparing" class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div v-for="metric in MICRO_METRICS" :key="metric.key" class="space-y-1">
            <div class="text-gray-500 text-xs">{{ metric.label }}</div>
            <div class="font-medium text-gray-800 dark:text-gray-200">
              {{ formatNum(store.totals[metric.key], metric.decimals ?? 0) }}{{ metric.unit }}
            </div>
          </div>
        </div>

        <!-- Comparison micros -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          <div
            v-for="metric in MICRO_METRICS"
            :key="metric.key"
            class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-neutral-800/70"
          >
            <span class="text-xs text-gray-500 dark:text-neutral-400">{{ metric.label }}</span>
            <div class="flex items-center gap-2 text-xs font-mono">
              <span class="text-emerald-700 dark:text-emerald-400 font-semibold">
                {{ formatNum(store.totals[metric.key], metric.decimals ?? 0) }}{{ metric.unit }}
              </span>
              <span class="text-gray-400">/</span>
              <span class="text-cyan-700 dark:text-cyan-400 font-semibold">
                {{ formatNum(store.compareTotals[metric.key], metric.decimals ?? 0) }}{{ metric.unit }}
              </span>
              <span class="text-gray-500 dark:text-neutral-500">
                ({{ formatDelta(store.totals[metric.key], store.compareTotals[metric.key], metric.unit, metric.decimals ?? 0) }})
              </span>
            </div>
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
.kcal-input::-webkit-inner-spin-button,
.kcal-input::-webkit-outer-spin-button {
  margin-left: 0.5rem;
}
</style>
