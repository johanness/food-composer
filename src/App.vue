<script setup lang="ts">
import FoodSearch from './components/FoodSearch.vue';
import PlateComposer from './components/PlateComposer.vue';
import NutritionGraphs from './components/NutritionGraphs.vue';
import GoalInput from './components/GoalInput.vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { Cog6ToothIcon, SunIcon, MoonIcon, ShareIcon, CheckIcon } from '@heroicons/vue/24/solid';
import { useThemeStore } from './stores/themeStore';
import { useFoodStore } from './stores/foodStore';

const showGoals = ref(false);
const copied = ref(false);
let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

const themeStore = useThemeStore();
const foodStore = useFoodStore();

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
  const url = foodStore.getShareUrl();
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

function handlePopState() {
  foodStore.restoreFromUrl(window.location.search);
}

onMounted(() => {
  window.addEventListener('popstate', handlePopState);
});

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState);
  if (copyResetTimer !== undefined) {
    clearTimeout(copyResetTimer);
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-50 text-gray-900 dark:bg-neutral-900 dark:text-gray-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-800 dark:selection:text-emerald-200 relative transition-colors duration-200">
    
    <!-- Goal Input Modal -->
    <div v-if="showGoals" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm">
        <GoalInput @close="showGoals = false" />
    </div>

    <div
      class="mx-auto px-4 py-12 sm:px-6 lg:px-8 transition-all duration-200"
      :class="foodStore.isComparing ? 'max-w-5xl' : 'max-w-3xl'"
    >
      
      <!-- Header -->
      <div class="text-center mb-12 space-y-4 relative">
        <div class="absolute right-0 top-0 flex items-center gap-1">
          <button
              @click="sharePlate()"
              class="p-2 transition-colors rounded-lg flex items-center gap-1.5"
              :class="copied
                ? 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-400'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 dark:text-neutral-500 dark:hover:text-white dark:hover:bg-neutral-800'"
              :title="copied ? 'Shareable link copied!' : 'Copy shareable link'"
              :aria-label="copied ? 'Shareable link copied' : 'Copy shareable link'"
          >
              <CheckIcon v-if="copied" class="w-5 h-5" />
              <ShareIcon v-else class="w-6 h-6" />
              <span v-if="copied" class="text-xs font-medium pr-0.5">Copied</span>
          </button>
          <button
              @click="themeStore.toggleTheme()"
              class="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 dark:text-neutral-500 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors rounded-lg"
              :title="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
              :aria-label="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          >
              <SunIcon v-if="themeStore.isDark" class="w-6 h-6" />
              <MoonIcon v-else class="w-6 h-6" />
          </button>
          <button 
              @click="showGoals = true"
              class="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 dark:text-neutral-500 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors rounded-lg"
              title="Configure Nutrition Goals"
              aria-label="Configure Nutrition Goals"
          >
              <Cog6ToothIcon class="w-6 h-6" />
          </button>
        </div>

        <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400">
          Food Composer
        </h1>
        <p class="text-lg text-gray-600 dark:text-gray-400 max-w-lg mx-auto">
          Distribute your daily calories equally among your favorite foods.
        </p>
      </div>

      <!-- App Core -->
      <div class="space-y-8">
          <FoodSearch />
          <PlateComposer />
          <NutritionGraphs />
      </div>

      <!-- Footer -->
       <footer class="mt-20 text-center text-sm text-gray-500 dark:text-neutral-600 border-t border-gray-200 dark:border-neutral-800 pt-8">
          <p>Built with Vue 3, Pinia & Tailwind CSS</p>
       </footer>
    </div>
  </div>
</template>
