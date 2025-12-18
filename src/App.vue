<script setup lang="ts">
import FoodSearch from './components/FoodSearch.vue';
import PlateComposer from './components/PlateComposer.vue';
</script>

<template>
  <div class="min-h-screen bg-neutral-900 text-gray-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
    <div class="max-w-3xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      
      <!-- Header -->
      <div class="text-center mb-12 space-y-4">
        <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
          Food Composer
        </h1>
        <p class="text-lg text-gray-400 max-w-lg mx-auto">
          Distribute your daily calories equally among your favorite foods.
        </p>
      </div>

      <!-- App Core -->
      <FoodSearch />
      
      <PlateComposer />

      <!-- Footer -->
       <footer class="mt-20 text-center text-sm text-neutral-600 border-t border-neutral-800 pt-8">
          <p>Built with Vue 3, Pinia & Tailwind CSS</p>
       </footer>
    </div>
  </div>
</template>
