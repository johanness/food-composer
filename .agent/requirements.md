# Project Name: Food Composer

## 🎯 High-Level Goal
The idea behind the project is to have an easy to use website wuth an input where I can search up and select some foods.
The application knows the nutrition facts of all the selected foods and does the following:
* it divides your daily needs of 2000 kcal by the amount of selected foods to get the kcal part for each food
* it caclulates the amount of each food for it to equal the kcal part for each food
* it adds together all the nutrition facts of all food parts together
* it prints the results:
  * what amount of each food is needed to get to the kcal part
  * what are the combined amounts of each nutrition like protein and vitamins
To be able to do that, a free source of nutrition facts must be found on the internet and be transformed to a format that can be easily indexed and used.

## 🛠 Tech Stack
* **Language:** TypeScript
* **Framework:** Vue JS
* **Database:** All in browser in memory
* **Styling:** Tailwind CSS, d3

## 📋 Functional Requirements
see High-Level Goal

## 🎨 UI/UX Preferences
* **Theme:** Dark mode by default
* **Layout:** mobile-responsive
* **Components:** some popular library

## 🚦 Verification & Testing
Define how the agent should verify the work:
* "Run `npm test` after every change."
* "Capture a screenshot of the login page to verify styling."
* "Verify the 'Submit' button is disabled until the form is valid."

## 📜 Constraints & Rules
* Do not use external CSS files; use Tailwind.
* Keep all components in the `src/components` folder.
