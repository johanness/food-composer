<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import type { Portion } from '../types';
import { useFoodStore, type GroupSlot } from '../stores/foodStore';
import { useSavedGroupsStore } from '../stores/savedGroupsStore';
import {
    XMarkIcon,
    BookmarkIcon,
    TrashIcon,
    CheckIcon,
} from '@heroicons/vue/24/outline';

const props = defineProps<{
    slotKey: GroupSlot;
    portions: Portion[];
    name: string;
    isComparing: boolean;
    isActive: boolean;
}>();

const store = useFoodStore();
const savedGroupsStore = useSavedGroupsStore();

const isSaving = ref(false);
const draftSaveName = ref('');
const saveInputRef = ref<HTMLInputElement | null>(null);

const foodIds = computed(() => props.portions.map((p) => p.food.id));

const matchedGroup = computed(() => savedGroupsStore.findMatchingGroup(foodIds.value));

const defaultLabel = computed(() => (props.slotKey === 'a' ? 'Group A' : 'Group B'));

const accentBadgeClass = computed(() =>
    props.slotKey === 'a'
        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
        : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400'
);

const activeRingClass = computed(() => {
    if (!props.isComparing || !props.isActive) {
        return 'border-gray-200 dark:border-neutral-800';
    }
    return props.slotKey === 'a'
        ? 'border-emerald-500/70 ring-1 ring-emerald-500/20'
        : 'border-cyan-500/70 ring-1 ring-cyan-500/20';
});

function handleNameInput(e: Event) {
    store.setGroupName(props.slotKey, (e.target as HTMLInputElement).value);
}

function handleSelectSavedGroup(e: Event) {
    const selectedId = (e.target as HTMLSelectElement).value;
    if (!selectedId) return;
    const found = savedGroupsStore.getGroupById(selectedId);
    if (found) {
        store.loadGroupIntoSlot(props.slotKey, found.foodIds, found.name);
    }
}

const isSavedAsCurrentName = computed(() => {
    if (!matchedGroup.value) return false;
    const trimmed = props.name.trim();
    return !trimmed || trimmed.toLowerCase() === matchedGroup.value.name.toLowerCase();
});

async function handleSaveClick() {
    if (foodIds.value.length === 0) return;

    const targetName = props.name.trim() || matchedGroup.value?.name || '';
    if (targetName) {
        const saved = savedGroupsStore.saveGroup(targetName, foodIds.value);
        if (saved) {
            store.setGroupName(props.slotKey, saved.name);
        }
        isSaving.value = false;
        return;
    }

    draftSaveName.value = '';
    isSaving.value = true;
    await nextTick();
    saveInputRef.value?.focus();
}

function confirmSaveGroup() {
    const trimmed = draftSaveName.value.trim();
    if (!trimmed || foodIds.value.length === 0) return;

    const saved = savedGroupsStore.saveGroup(trimmed, foodIds.value);
    if (saved) {
        store.setGroupName(props.slotKey, saved.name);
    }
    isSaving.value = false;
}

function cancelSave() {
    isSaving.value = false;
}

function deleteMatchedGroup() {
    if (matchedGroup.value) {
        savedGroupsStore.deleteGroup(matchedGroup.value.id);
    }
}
</script>

<template>
    <div
        class="bg-white dark:bg-neutral-900/70 border rounded-2xl p-4 space-y-3 transition-all duration-200"
        :class="activeRingClass"
        @click="isComparing && store.setActiveSlot(slotKey)"
    >
        <!-- Group Header & Controls -->
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100 dark:border-neutral-800">
            <div class="flex items-center gap-2 min-w-0 flex-1">
                <span
                    v-if="isComparing"
                    class="px-2 py-0.5 text-xs font-bold rounded-md shrink-0"
                    :class="accentBadgeClass"
                >
                    {{ slotKey.toUpperCase() }}
                </span>

                <input
                    type="text"
                    :value="name"
                    @input="handleNameInput"
                    @click.stop
                    :placeholder="matchedGroup ? matchedGroup.name : (isComparing ? defaultLabel : 'Group name (optional)...')"
                    aria-label="Food group name"
                    class="min-w-0 flex-1 bg-transparent text-sm font-semibold text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500 focus:outline-none border-b border-transparent focus:border-emerald-500 py-0.5"
                />

                <span
                    v-if="matchedGroup"
                    class="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0"
                    :title="`Matches saved group: ${matchedGroup.name}`"
                >
                    <CheckIcon class="w-3 h-3" />
                    {{ matchedGroup.name }}
                </span>
            </div>

            <div class="flex items-center gap-1.5 shrink-0" @click.stop>
                <!-- Saved Group Picker -->
                <div v-if="savedGroupsStore.groups.length > 0" class="flex items-center gap-1">
                    <select
                        :value="matchedGroup?.id ?? ''"
                        @change="handleSelectSavedGroup"
                        aria-label="Select saved food group"
                        class="text-xs bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-neutral-700 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 max-w-[150px]"
                    >
                        <option value="" disabled>Saved groups...</option>
                        <option
                            v-for="group in savedGroupsStore.groups"
                            :key="group.id"
                            :value="group.id"
                        >
                            {{ group.name }} ({{ group.foodIds.length }})
                        </option>
                    </select>

                    <button
                        v-if="matchedGroup"
                        type="button"
                        @click="deleteMatchedGroup"
                        title="Delete this saved group"
                        aria-label="Delete matched saved group"
                        class="p-1.5 text-gray-400 hover:text-red-500 dark:text-neutral-500 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                        <TrashIcon class="w-4 h-4" />
                    </button>
                </div>

                <!-- Save Current Group -->
                <button
                    v-if="portions.length > 0 && !isSaving && !isSavedAsCurrentName"
                    type="button"
                    @click="handleSaveClick"
                    title="Save group locally"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                >
                    <BookmarkIcon class="w-3.5 h-3.5" />
                    <span>Save</span>
                </button>

                <!-- Clear Group -->
                <button
                    v-if="portions.length > 0 || name"
                    type="button"
                    @click="store.clearSlot(slotKey)"
                    title="Clear group"
                    aria-label="Clear group"
                    class="px-2 py-1.5 text-xs text-gray-400 hover:text-red-500 dark:text-neutral-500 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                >
                    Clear
                </button>
            </div>
        </div>

        <!-- Inline Save Form -->
        <form
            v-if="isSaving"
            @submit.prevent="confirmSaveGroup"
            @click.stop
            class="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700"
        >
            <input
                ref="saveInputRef"
                v-model="draftSaveName"
                type="text"
                placeholder="Name this food group..."
                class="flex-1 min-w-0 bg-white dark:bg-neutral-900 border border-gray-300 dark:border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
                type="submit"
                :disabled="!draftSaveName.trim()"
                class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40 transition-colors"
            >
                Save
            </button>
            <button
                type="button"
                @click="cancelSave"
                class="px-2 py-1.5 text-xs text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
            >
                Cancel
            </button>
        </form>

        <!-- Food Portion Cards -->
        <div v-if="portions.length > 0" class="space-y-2">
            <div
                v-for="item in portions"
                :key="item.food.id"
                class="group relative flex items-center justify-between gap-3 bg-gray-50/70 dark:bg-neutral-800 rounded-xl px-3.5 py-2.5 border border-gray-200/80 dark:border-neutral-700/60 hover:border-emerald-500/60 dark:hover:border-emerald-500/50 transition-all duration-150"
            >
                <div class="min-w-0 flex-1">
                    <h3 class="text-sm sm:text-base font-semibold text-gray-900 dark:text-white tracking-tight leading-snug">
                        {{ item.food.name }}
                    </h3>
                    <div class="text-xs text-gray-500 mt-1 flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 bg-white dark:bg-neutral-700 rounded text-gray-600 dark:text-gray-400 border border-gray-200/60 dark:border-transparent">
                            {{ item.food.group || 'Food' }}
                        </span>
                        <span>{{ item.food.nutrition.calories }} kcal/100g</span>
                    </div>
                </div>

                <div class="flex items-center gap-2.5 shrink-0">
                    <div class="text-right">
                        <div class="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 leading-none">
                            {{ item.weight }}<span class="text-xs sm:text-sm text-emerald-700 dark:text-emerald-600 font-medium lowercase ml-0.5">g</span>
                        </div>
                        <div class="text-[11px] text-gray-500 dark:text-neutral-500 font-mono mt-1">
                            = {{ Math.round(item.totalCalories) }} kcal
                        </div>
                    </div>

                    <button
                        type="button"
                        @click.stop="store.removeFoodFromSlot(slotKey, item.food.id)"
                        aria-label="Remove food"
                        class="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-gray-200/70 dark:hover:bg-neutral-700/60"
                    >
                        <XMarkIcon class="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-8 text-gray-400 dark:text-neutral-500">
            <p class="text-sm font-medium">
                {{ isComparing ? `${defaultLabel} is empty` : 'Your plate is empty' }}
            </p>
            <p class="text-xs mt-1">
                {{ isComparing
                    ? `Click here and search above, or pick a saved group`
                    : 'Search for food above or pick a saved group' }}
            </p>
        </div>
    </div>
</template>
