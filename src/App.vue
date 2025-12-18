<script setup lang="ts">
import FoodSearch from './components/FoodSearch.vue';
import PlateComposer from './components/PlateComposer.vue';
import NutritionGraphs from './components/NutritionGraphs.vue';
import GoalInput from './components/GoalInput.vue';
import { ref } from 'vue';
import { Cog6ToothIcon } from '@heroicons/vue/24/solid';

const showGoals = ref(false);
</script>

<template>
  <div class="min-h-screen bg-neutral-900 text-gray-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200 relative">
    
    <!-- Goal Input Modal -->
    <div v-if="showGoals" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <GoalInput @close="showGoals = false" />
    </div>

    <div class="max-w-3xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      
      <!-- Header -->
      <div class="text-center mb-12 space-y-4 relative">
        <button 
            @click="showGoals = true"
            class="absolute right-0 top-0 p-2 text-neutral-500 hover:text-white transition-colors rounded-lg hover:bg-neutral-800"
            title="Configure Nutrition Goals"
        >
            <Cog6ToothIcon class="w-6 h-6" />
        </button>

        <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
          Food Composer
        </h1>
        <p class="text-lg text-gray-400 max-w-lg mx-auto">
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
       <footer class="mt-20 text-center text-sm text-neutral-600 border-t border-neutral-800 pt-8">
          <p>Built with Vue 3, Pinia & Tailwind CSS</p>
       </footer>
    </div>
  </div>
</template>
