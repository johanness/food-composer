# Food Composer Requirements

## 🎯 Project Overview
**Food Composer** is a client-side web application designed to help users construct mathematically balanced meal plans. Users select a list of foods, and the application automates the portion control by distributing a daily target of **2000 kcal** equally among the selected items, providing a precise breakdown of grams needed and resulting nutritional value.

## 🛠 Technology Stack
**Core Framework**
- **Runtime:** Node.js (Development)
- **Language:** TypeScript
- **Build Tool:** Vite (for fast HMR and bundling)
- **Framework:** Vue.js 3 (Composition API, Script Setup)

**State & Logic**
- **State Management:** Pinia (Store for managing selected foods and totals)
- **Search Engine:** Fuse.js (Client-side fuzzy search for instant food lookups)
- **Animation:** FormKit AutoAnimate (for smooth list reordering/insertion)
- **Utilities:** VueUse (collection of essential Vue composition utilities)

**Styling & UI**
- **CSS Framework:** Tailwind CSS
- **Visualization:** d3.js (for nutrition charts/graphs)
- **Icons:** Heroicons or similar SVG library
- **Theme:** Dark mode by default (Premium, High-Contrast)

## 📋 Functional Specifications

### 1. Food Search & Selection
- **Global Food Index:** App loads a lightweight JSON dataset of common foods with their nutrition facts (Calories, Protein, Fat, Carbs) on startup.
- **Instant Search:** Users type into a search bar; Fuse.js returns results instantly, handling typos.
- **Selection:** Clicking a food adds it to the "Composer Plate" (Cart).

### 2. The "Equal Split" Algorithm
- **Input:** List of $N$ selected foods.
- **Constant:** Daily Target = 2000 kcal.
- **Logic:**
    1. **Target per food:** $T_{food} = 2000 / N$ kcal.
    2. **Portion Calculation:** For each food with caloric density $C$ (kcal/100g):
       $$Weight (g) = (T_{food} / C) \times 100$$
    3. **Aggregation:** Sum total Protein, Carbs, Fat based on calculated weights.
    
### 3. Dynamic Results Dashboard
- **Real-time Updates:** As soon as a food is added/removed, all portions recalculate instantly.
- **Output:**
    - List of foods with their required weight in grams.
    - Total macro-nutrients summary (e.g., "Total Protein: 140g").

## 🎨 Design & Experience
- **Aesthetic:** "Premium Modern". Think glassmorphism, subtle gradients, and deep blacks/grays.
- **Layout:** Mobile-first responsive design.
    - *Desktop:* Split screen (Search Left, Results Right).
    - *Mobile:* Stacked view or Tabbed interface.
- **Feedback:** Animations when items enter or leave the list.

## 💾 Data Strategy
- **Source:** Open-source nutrition JSON (to be identified/mocked initially).
- **Persistence:** LocalStorage (optional, to save the user's last meal plan).
- **Constraints:** No backend server. Everything runs in the browser.

## 🚦 Verification & Testing
- **Unit Tests:** Vitest for the math algorithms (calorie splitting logic).
- **E2E:** Playwright (optional) for critical user flows.
- **Manual:** Verify "2000 kcal" total always remains constant regardless of food count.
