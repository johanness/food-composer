# AGENTS.md

Guidelines and repository reference for AI coding agents working in `food-composer`.

## Git & Remote Rules

- **Never push to GitHub or any remote** (`git push` is strictly prohibited).
- Only create local commits when explicitly asked by the user.

## Documentation Maintenance

- **Keep `README.md` and `AGENTS.md` up to date on important changes** (such as datasource updates, new tracked nutrients, architectural/layout changes, toolchain or command changes, and shifts in known baseline issues).

## Project Overview

**Food Composer** is a client-side Vue 3 + TypeScript + Vite web application with no backend. It lets users search a static dataset of 5,431 USDA FoodData Central Survey Foods (FNDDS 2021–2023), add them to a plate, split a daily calorie target (default `2000` kcal) equally across selected foods, calculate gram portions for each item, and inspect 28 macro-, lipid-, mineral-, and vitamin targets based on official 2000 kcal adult reference values (IOM DRIs, DGA, FDA Daily Values), with a persisted light/dark theme.

See [.agent/requirements.md](.agent/requirements.md) for the original product specification and [README.md](README.md) for user-facing documentation.

## Environment & Toolchain

- **Node.js:** `24.11.0` (pinned in `.tool-versions`)
- **Framework & State:** Vue 3 (`<script setup lang="ts">`), Pinia (setup stores)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/postcss` + `@import "tailwindcss";` + `@custom-variant dark` in `src/style.css`), Heroicons (`@heroicons/vue`), `@formkit/auto-animate`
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
- **Rebuild `foods.json` from raw archive:** `node src/scripts/transform.ts`

### Baseline Status

`npx vitest run` (43 tests across 11 files), `npx vue-tsc -b`, and `npm run build` (`vue-tsc -b && vite build`) all pass cleanly with zero errors.

Do not introduce `vue-tsc` errors in files you touch.

## Repository Layout

- `index.html` — Entry HTML with early `localStorage` theme bootstrap to prevent flash of wrong theme
- `src/App.vue` — Root layout, header with theme toggle and goal modal button
- `src/types.ts` — `Nutrition`, `Food` (including optional `aliases`), and `Portion` interfaces (31 nutrient fields)
- `src/constants/nutrients.ts` — Single source of truth for `TRACKED_NUTRIENTS` metadata and default 2000 kcal targets
- `src/stores/foodStore.ts` — Pinia setup store `useFoodStore` (single-plate and Group A/B comparison state, `targetKcal`, `portions`, `totals`, `targets`, and URL state hydration/sync)
- `src/stores/savedGroupsStore.ts` — Pinia setup store `useSavedGroupsStore` (persists named food groups in `localStorage` and matches URL food sets)
- `src/stores/themeStore.ts` — Pinia setup store `useThemeStore` (persists `'light' | 'dark'` in `localStorage`)
- `src/services/calculator.ts` — `calculatePortions` (equal calorie split, `0` weight guard for zero-calorie foods) and `calculateTotalNutrition`
- `src/services/searchService.ts` — Two-tier food search (`searchFoods`, `getFoodGroups`, `getMatchedAliases`, `getAllFoods`, `getFoodById`) over `src/data/foods.json` combining exact/multi-token matching + staple ranking with `Fuse.js` fuzzy fallback, category filtering, and nutrition sorting
- `src/services/nutrientRating.ts` — Smooth gradient nutrient ratings (`getNutrientRating`, `summarizeGroupRating`) with advisory upper-limit handling for water-soluble vitamins
- `src/services/urlState.ts` — Compact base36/diff URL parameter encoding and decoding (`f`, `n`, `f2`, `n2`, `c`, `k`, `g`) for shareable plates and comparisons
- `src/components/FoodSearch.vue` — Search input with active-group target switcher in comparison mode, category/sort controls, keyboard navigation, and dropdown results showing categories, matched aliases, and per-100g calories/protein (top 50 matches)
- `src/components/GroupPanel.vue` — Food group card with editable group name, local saved-group selector/matcher, save/clear controls, and compact portion rows
- `src/components/PlateComposer.vue` — Daily target input, compare/swap/share controls, single or side-by-side `GroupPanel`s, and macro/micro comparison dashboard
- `src/components/NutritionGraphs.vue` — Grouped target verification (always-visible core essentials; collapsible Minerals and Vitamins with A/B summary badges)
- `src/components/NutrientBar.vue` — Gradient progress bar row (single or dual A/B comparison bars) with min/max markers for a tracked nutrient
- `src/components/GoalInput.vue` — Scrollable modal form editing min/max targets in `useFoodStore`
- `src/scripts/transform.ts` — Node script that decompresses `src/data/foods-raw.json.gz` (or reads `foods-raw.json`), cleans `NFS` suffixes from display names, extracts filtered `Additional Description` and curated grocery synonym `aliases`, and maps USDA `SurveyFoods` / `FoundationFoods` to `src/data/foods.json`
- `src/data/foods-raw.json.gz`, `src/data/foods.json` — Compressed raw USDA FNDDS archive and transformed nutrition dataset
- `tsconfig.app.json`, `tsconfig.node.json` — Separate TS configs for Vue app (`src/scripts` excluded) and Node scripts (`vite.config.ts`, `src/scripts/**/*.ts`)
- `vite.config.ts`, `.github/workflows/deploy.yml` — Vite config (`base: '/food-composer/'`) and GitHub Pages CI/CD workflow

## Coding Conventions

- Use Vue 3 Composition API with `<script setup lang="ts">` and Pinia setup stores (`defineStore('name', () => { ... })`).
- Respect `tsconfig.app.json` compiler rules (`strict`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`).
- Maintain both light and dark Tailwind styles (`dark:` variants with neutral/gray surfaces and `emerald-*` accents).
- Add or update Vitest unit tests alongside changes to `src/services/` or `src/stores/`.
