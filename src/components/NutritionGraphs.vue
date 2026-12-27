<script setup lang="ts">
import { computed, ref } from 'vue';
import { ChevronDownIcon } from '@heroicons/vue/24/outline';
import { useFoodStore } from '../stores/foodStore';
import { useThemeStore } from '../stores/themeStore';
import {
    TRACKED_NUTRIENTS,
    type NutrientCategory,
} from '../constants/nutrients';
import {
    getNutrientRating,
    summarizeGroupRating,
    type GroupRatingSummary,
} from '../services/nutrientRating';
import type { Nutrition } from '../types';
import NutrientBar, { type NutrientRow } from './NutrientBar.vue';

interface CollapsibleGroup {
    id: Exclude<NutrientCategory, 'core'>;
    title: string;
    rowsA: NutrientRow[];
    rowsB: NutrientRow[];
    summaryA: GroupRatingSummary;
    summaryB: GroupRatingSummary;
}

const store = useFoodStore();
const themeStore = useThemeStore();

const expandedGroups = ref<Record<Exclude<NutrientCategory, 'core'>, boolean>>({
    minerals: false,
    vitamins: false,
});

function toggleGroup(id: Exclude<NutrientCategory, 'core'>) {
    expandedGroups.value[id] = !expandedGroups.value[id];
}

function buildRows(category: NutrientCategory, totals: Nutrition): NutrientRow[] {
    return TRACKED_NUTRIENTS.filter((n) => n.category === category).map((meta) => {
        const current = totals[meta.key] ?? 0;
        const target = store.targets[meta.key];
        return {
            meta,
            current,
            min: target.min,
            max: target.max,
            rating: getNutrientRating(current, target.min, target.max, meta.upperLimit),
        };
    });
}

const coreRowsA = computed(() => buildRows('core', store.totals));
const coreRowsB = computed(() => (store.isComparing ? buildRows('core', store.compareTotals) : []));

const collapsibleGroups = computed<CollapsibleGroup[]>(() => {
    const definitions: Array<{ id: Exclude<NutrientCategory, 'core'>; title: string }> = [
        { id: 'minerals', title: 'Minerals' },
        { id: 'vitamins', title: 'Vitamins' },
    ];

    return definitions.map(({ id, title }) => {
        const rowsA = buildRows(id, store.totals);
        const rowsB = store.isComparing ? buildRows(id, store.compareTotals) : [];
        return {
            id,
            title,
            rowsA,
            rowsB,
            summaryA: summarizeGroupRating(rowsA.map((r) => r.rating)),
            summaryB: summarizeGroupRating(rowsB.map((r) => r.rating)),
        };
    });
});

function formatNum(num: number) {
    if (num > 0 && num < 10) {
        return Math.round(num * 10) / 10;
    }
    return Math.round(num);
}

function getSummaryColor(summary: GroupRatingSummary): string {
    return themeStore.isDark ? summary.badgeColorDark : summary.badgeColorLight;
}
</script>

<template>
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-6 shadow-sm transition-colors duration-200 space-y-6">
        <div class="flex items-center justify-between gap-2">
            <h3 class="text-gray-500 dark:text-neutral-400 text-sm font-medium uppercase tracking-wider">
                {{ store.isComparing ? 'Target Verification (A vs B)' : 'Target Verification' }}
            </h3>
            <span class="text-xs text-gray-400 dark:text-neutral-500">
                Core &bull; Minerals &bull; Vitamins
            </span>
        </div>

        <!-- Core Nutrients (Always Visible) -->
        <div class="space-y-4">
            <NutrientBar
                v-for="(row, index) in coreRowsA"
                :key="row.meta.key"
                :row="row"
                :compare-row="store.isComparing ? coreRowsB[index] : undefined"
                :is-dark="themeStore.isDark"
            />
        </div>

        <!-- Collapsible Groups (Minerals & Vitamins) -->
        <div class="space-y-3 pt-2 border-t border-gray-100 dark:border-neutral-800">
            <div
                v-for="group in collapsibleGroups"
                :key="group.id"
                class="border border-gray-200 dark:border-neutral-800 rounded-xl overflow-hidden bg-gray-50/60 dark:bg-neutral-900/60"
            >
                <button
                    type="button"
                    @click="toggleGroup(group.id)"
                    :aria-expanded="expandedGroups[group.id]"
                    class="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-gray-100/70 dark:hover:bg-neutral-800/70 transition-colors"
                >
                    <div class="flex items-center gap-2.5">
                        <span
                            class="w-2.5 h-2.5 rounded-full shrink-0"
                            :style="{ backgroundColor: group.summaryA.dotColor }"
                        ></span>
                        <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">
                            {{ group.title }}
                        </span>
                        <span class="text-xs text-gray-400 dark:text-neutral-500">
                            ({{ group.rowsA.length }})
                        </span>
                    </div>

                    <div class="flex items-center gap-3 ml-auto">
                        <!-- Mini per-nutrient rating dots visible while collapsed (single-plate mode) -->
                        <div v-if="!store.isComparing" class="flex items-center gap-1" aria-hidden="true">
                            <span
                                v-for="row in group.rowsA"
                                :key="row.meta.key"
                                class="w-2 h-2 rounded-full transition-colors duration-300"
                                :style="{ backgroundColor: row.rating.barColor }"
                                :title="`${row.meta.label}: ${formatNum(row.current)} / ${row.min}-${row.max}${row.meta.unit}`"
                            ></span>
                        </div>

                        <span
                            class="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-neutral-800 border border-gray-200/80 dark:border-neutral-700"
                            :style="{ color: getSummaryColor(group.summaryA) }"
                        >
                            {{ store.isComparing ? `A: ${group.summaryA.inRangeCount}/${group.summaryA.totalCount}` : `${group.summaryA.inRangeCount}/${group.summaryA.totalCount} met` }}
                        </span>

                        <span
                            v-if="store.isComparing"
                            class="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-neutral-800 border border-gray-200/80 dark:border-neutral-700"
                            :style="{ color: getSummaryColor(group.summaryB) }"
                        >
                            B: {{ group.summaryB.inRangeCount }}/{{ group.summaryB.totalCount }}
                        </span>

                        <ChevronDownIcon
                            class="w-4 h-4 text-gray-400 dark:text-neutral-500 transition-transform duration-200"
                            :class="expandedGroups[group.id] ? 'rotate-180' : ''"
                        />
                    </div>
                </button>

                <div
                    v-if="expandedGroups[group.id]"
                    class="px-4 pb-4 pt-3 space-y-4 border-t border-gray-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                >
                    <NutrientBar
                        v-for="(row, index) in group.rowsA"
                        :key="row.meta.key"
                        :row="row"
                        :compare-row="store.isComparing ? group.rowsB[index] : undefined"
                        :is-dark="themeStore.isDark"
                    />
                </div>
            </div>
        </div>
    </div>
</template>
