# AGENTS.md

Guidelines and repository reference for AI coding agents working in `food-composer`.

## Git & Remote Rules

- **Never push to GitHub or any remote** (`git push` is strictly prohibited).
- Only create local commits when explicitly asked by the user.

## Project Overview

**Food Composer** is a client-side Vue 3 + TypeScript + Vite web application with no backend. It lets users search a static dataset of 365 USDA FoodData Central foods, add them to a plate, split a daily calorie target (default `2000` kcal) equally across selected foods, calculate gram portions for each item, and inspect macro- and micronutrient totals against configurable min/max targets.

See [.agent/requirements.md](.agent/requirements.md) for the original product specification.

## Environment & Toolchain

- **Node.js:** `24.11.0` (pinned in `.tool-versions`)
- **Framework & State:** Vue 3 (`<script setup lang="ts">`), Pinia (setup store)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/postcss` + `@import "tailwindcss";` in `src/style.css`), Heroicons (`@heroicons/vue`), `@formkit/auto-animate`
- **Search:** `fuse.js`
- **Build & Test:** Vite 8, `vue-tsc`, Vitest 5
- **Dependency notes:**
  - Keep `typescript` on `6.x` until `vue-tsc` supports `typescript` 7+ (`typescript@7.x` removes the `./lib/tsc` subpath export used by `vue-tsc`).
  - Keep `jsdom` compatible with Node `24.11.0` (`29.x`; `31.x` requires `>=24.15.0`).
  - `d3` is present in `package.json` dependencies but is currently unused (`NutritionGraphs.vue` renders HTML/Tailwind bars).

## Commands

- **Dev server:** `npm run dev`
- **Unit tests:** `npx vitest run`
- **Bundle only:** `npx vite build`
- **Type-check + build:** `npm run build` (`vue-tsc -b && vite build`)
- **Type-check only:** `npx vue-tsc -b`

### Known Baseline Issues

`npx vitest run` (9 tests across 3 files) and `npx vite build` pass, while `npx vue-tsc -b` currently exits non-zero due to 14 pre-existing type errors:
- Unused imports/bindings in `src/components/GoalInput.vue` (`ref`), `src/components/NutritionGraphs.vue` (`computed`), and `src/components/PlateComposer.vue` (`parent`).
- Optional `Nutrition` fields typed as `number | undefined` accessed without narrowing in `src/components/NutritionGraphs.vue`.
- `src/scripts/transform.ts` uses `node:fs`, `node:path`, `node:url`, and `process.exit(1)` while matched by `tsconfig.app.json` (`"types": ["vite/client"]`).

Do not introduce new `vue-tsc` errors in files you touch.

## Repository Layout

- `src/App.vue` — Root layout, header, and modal toggle for nutritional goals
- `src/types.ts` — `Nutrition`, `Food`, and `Portion` interfaces
- `src/stores/foodStore.ts` — Pinia setup store `useFoodStore` (`selectedFoods`, `targetKcal`, `portions`, `totals`, `targets`)
- `src/services/calculator.ts` — `calculatePortions` (equal calorie split, `0` weight guard for zero-calorie foods) and `calculateTotalNutrition`
- `src/services/searchService.ts` — `Fuse.js` fuzzy search (`searchFoods`, `getAllFoods`) over `src/data/foods.json`
- `src/components/FoodSearch.vue` — Search input and dropdown results
- `src/components/PlateComposer.vue` — Daily target input, food portion cards, macro/micro totals dashboard
- `src/components/NutritionGraphs.vue` — Progress bars with min/max markers and status colors
- `src/components/GoalInput.vue` — Modal form editing min/max targets in `useFoodStore`
- `src/scripts/transform.ts` — Script that maps USDA `FoundationFoods` in `src/data/foods-raw.json` to `src/data/foods.json`
- `src/data/foods-raw.json`, `src/data/foods.json` — Raw and transformed nutrition datasets

## Coding Conventions

- Use Vue 3 Composition API with `<script setup lang="ts">` and Pinia setup stores (`defineStore('name', () => { ... })`).
- Respect `tsconfig.app.json` compiler rules (`strict`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`).
- Maintain the existing dark-mode Tailwind aesthetic (`neutral-900`/`neutral-800` surfaces, `emerald-*` accents).
- Add or update Vitest unit tests alongside changes to `src/services/` or `src/stores/`.
