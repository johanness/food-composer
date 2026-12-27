import Fuse from 'fuse.js';
import foodsData from '../data/foods.json';
import type { Food } from '../types';

// Cast the JSON to Food[] since JSON import types can be loose
const allFoods: Food[] = foodsData as Food[];
const foodsById = new Map<string, Food>(allFoods.map((food) => [food.id, food]));

const options = {
    keys: ['name'],
    threshold: 0.4, // 0.0 is perfect match, 1.0 is match anything
    distance: 100,
};

const fuse = new Fuse(allFoods, options);

export function searchFoods(query: string): Food[] {
    if (!query.trim()) {
        return allFoods;
    }
    const result = fuse.search(query);
    return result.map((r) => r.item);
}

export function getAllFoods(): Food[] {
    return allFoods;
}

export function getFoodById(id: string): Food | undefined {
    return foodsById.get(id);
}
