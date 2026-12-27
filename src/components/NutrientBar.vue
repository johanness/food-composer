<script setup lang="ts">
import type { NutrientMeta } from '../constants/nutrients';
import type { NutrientRating } from '../services/nutrientRating';

export interface NutrientRow {
    meta: NutrientMeta;
    current: number;
    min: number;
    max: number;
    rating: NutrientRating;
}

defineProps<{
    row: NutrientRow;
    isDark: boolean;
}>();

function getProgressWidth(current: number, max: number) {
    const limit = max * 1.2 || 100;
    return Math.min((current / limit) * 100, 100);
}

function getMarkerPercent(value: number, max: number) {
    const limit = max * 1.2 || 100;
    return Math.min((value / limit) * 100, 100);
}

function formatNum(num: number) {
    if (num > 0 && num < 10) {
        return Math.round(num * 10) / 10;
    }
    return Math.round(num);
}
</script>

<template>
    <div class="space-y-1.5">
        <div class="flex justify-between items-end text-sm gap-2">
            <div class="flex items-center gap-2 min-w-0">
                <span class="font-medium text-gray-700 dark:text-gray-300">{{ row.meta.label }}</span>
                <span
                    v-if="row.meta.upperLimit === 'advisory' && row.current > row.max"
                    class="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 truncate"
                    :title="row.meta.note"
                >
                    {{ row.meta.category === 'vitamins' ? 'water-soluble' : 'no food UL' }}
                </span>
            </div>
            <div class="text-right shrink-0">
                <span
                    class="font-semibold"
                    :style="{ color: isDark ? row.rating.textColorDark : row.rating.textColorLight }"
                >
                    {{ formatNum(row.current) }}
                </span>
                <span class="text-gray-400 dark:text-gray-500 text-xs ml-1">
                    / {{ row.min }}-{{ row.max }}{{ row.meta.upperLimit === 'advisory' ? '+' : '' }}{{ row.meta.unit }}
                </span>
            </div>
        </div>

        <div class="h-2.5 bg-gray-200 dark:bg-neutral-800 rounded-full overflow-hidden relative">
            <div
                v-if="row.min > 0"
                class="absolute top-0 bottom-0 w-0.5 bg-gray-400/80 dark:bg-neutral-500 z-10"
                :style="{ left: `${getMarkerPercent(row.min, row.max)}%` }"
            ></div>
            <div
                class="absolute top-0 bottom-0 w-0.5 z-10"
                :class="row.meta.upperLimit === 'advisory' ? 'bg-gray-300/60 dark:bg-neutral-700' : 'bg-gray-400/80 dark:bg-neutral-500'"
                :style="{ left: `${getMarkerPercent(row.max, row.max)}%` }"
            ></div>
            <div
                class="h-full transition-all duration-500 ease-out rounded-full"
                :style="{
                    width: `${getProgressWidth(row.current, row.max)}%`,
                    background: row.rating.barGradient,
                }"
            ></div>
        </div>
    </div>
</template>
