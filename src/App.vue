<script setup lang="ts">
import FoodSearch from './components/FoodSearch.vue';
import PlateComposer from './components/PlateComposer.vue';
import NutritionGraphs from './components/NutritionGraphs.vue';
import GoalInput from './components/GoalInput.vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { Cog6ToothIcon, SunIcon, MoonIcon } from '@heroicons/vue/24/solid';
import { useThemeStore } from './stores/themeStore';
import { useFoodStore } from './stores/foodStore';

const showGoals = ref(false);

const themeStore = useThemeStore();
const foodStore = useFoodStore();

function handlePopState() {
  foodStore.restoreFromUrl(window.location.search);
}

onMounted(() => {
  window.addEventListener('popstate', handlePopState);
});

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState);
});
</script>

<template>
  <div class="min-h-screen bg-gray-50 text-gray-900 dark:bg-neutral-900 dark:text-gray-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-800 dark:selection:text-emerald-200 relative transition-colors duration-200">
    
    <!-- Goal Input Modal -->
    <div v-if="showGoals" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm">
        <GoalInput @close="showGoals = false" />
    </div>

    <div
      class="mx-auto px-4 py-6 sm:py-10 sm:px-6 lg:px-8 transition-all duration-200"
      :class="foodStore.isComparing ? 'max-w-5xl' : 'max-w-3xl'"
    >
      
      <!-- Header -->
      <div class="mb-8 sm:mb-12 space-y-4">
        <div class="flex items-center justify-end gap-1">
          <button
              type="button"
              @click="themeStore.toggleTheme()"
              class="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 dark:text-neutral-500 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors rounded-lg"
              :title="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
              :aria-label="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          >
              <SunIcon v-if="themeStore.isDark" class="w-6 h-6" />
              <MoonIcon v-else class="w-6 h-6" />
          </button>
          <button 
              type="button"
              @click="showGoals = true"
              class="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 dark:text-neutral-500 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors rounded-lg"
              title="Configure Nutrition Goals"
              aria-label="Configure Nutrition Goals"
          >
              <Cog6ToothIcon class="w-6 h-6" />
          </button>
        </div>

        <div class="text-center space-y-3">
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400">
            Food Composer
          </h1>
          <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-lg mx-auto">
            Distribute your daily calories equally among your favorite foods.
          </p>
        </div>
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
