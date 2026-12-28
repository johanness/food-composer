# Food Composer

A client-side meal and nutrition planning web application built with Vue 3, TypeScript, Pinia, Tailwind CSS v4, and Vite.

Select foods from a dataset of **5,431 USDA Survey Foods (FNDDS 2021–2023)**, set a daily calorie target (default `2000` kcal), and Food Composer divides calories equally across your selected foods—calculating exact gram portions and checking macro- and micronutrient totals against official reference ranges.

## Features

- **Smart Food Search:** Instant client-side search across 5,431 cooked and everyday foods combining multi-token & synonym matching (USDA `Additional Description` aliases + grocery synonyms like `tofu` → `Soybean curd`, `zucchini` → `Summer squash`), `Fuse.js` fuzzy fallback, staple-first ranking, category filtering, protein/calorie sorting, keyboard navigation, and per-100g calorie/protein badges.
- **Equal-Calorie Portioning:** Automatically splits your daily calorie target across all selected foods and computes required gram weights.
- **Comprehensive Nutrient Tracking:** Aggregates 31 nutrients and verifies 28 targets (macros, lipids, minerals, and vitamins including Vitamin B12, Vitamin D, Folate, Magnesium, and Zinc) against default 2000 kcal adult reference values (National Academies / IOM DRIs, Dietary Guidelines for Americans, and FDA Daily Values).
- **Editable Targets:** Customize min/max targets for every tracked nutrient via the settings modal.
- **Saved Groups & Side-by-Side Comparison:** Save named food groups locally in `localStorage`, compare two food groups side by side across macros, micros, and target verification bars, and auto-detect matching saved groups when loading shared URLs.
- **Shareable Plate & Comparison URLs:** Selected foods, group names, comparison plates, custom calorie targets, and modified nutrient goals are synced to compact URL query parameters (`?f=...&n=...&f2=...&n2=...&k=...&g=...`) with a header share button for one-click copying and restoration.
- **Light & Dark Mode:** Toggleable theme persisted in `localStorage` (defaults to dark mode).

## Getting Started

Requires **Node.js `24.11.0`** (see `.tool-versions`).

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npx vitest run` — Run unit tests (Vitest)
- `npx vite build` — Build the production bundle into `dist/`
- `npx vue-tsc -b` — Run TypeScript project type-checking
- `node src/scripts/transform.ts` — Regenerate `src/data/foods.json` from `src/data/foods-raw.json.gz`

## Data Source

Nutrition data is sourced from **USDA FoodData Central — Survey Foods (FNDDS 2021–2023)** (`FoodData_Central_survey_food_json_2024-10-31.zip`), stored compressed in `src/data/foods-raw.json.gz` and transformed into `src/data/foods.json`.
