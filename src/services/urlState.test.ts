import { describe, it, expect } from 'vitest';
import {
    encodeFoodId,
    decodeFoodId,
    encodeFoodIds,
    decodeFoodIds,
    encodeTargetsDiff,
    decodeTargetsDiff,
    applyUrlSearchParams,
    parseUrlSearchParams,
    buildShareUrl,
} from './urlState';
import { createDefaultTargets } from '../constants/nutrients';
import type { Food } from '../types';

const sampleFoods: Record<string, Food> = {
    '2706337': {
        id: '2706337',
        name: 'Abalone',
        nutrition: { calories: 177, protein: 21.2, carbs: 7.46, fat: 6.12 },
    },
    '2708809': {
        id: '2708809',
        name: 'Adobo, with noodles',
        nutrition: { calories: 172, protein: 16.9, carbs: 8.14, fat: 7.66 },
    },
    '2708958': {
        id: '2708958',
        name: 'Adobo, with rice',
        nutrition: { calories: 181, protein: 17.7, carbs: 8.86, fat: 7.94 },
    },
};

const resolveSample = (id: string) => sampleFoods[id];

describe('urlState', () => {
    it('encodes and decodes numeric USDA food IDs in compact base36', () => {
        expect(encodeFoodId('2706337')).toBe('1m081');
        expect(decodeFoodId('1m081')).toBe('2706337');

        expect(encodeFoodIds(['2706337', '2708809', '2708958'])).toBe('1m081.1m24p.1m28u');
        expect(decodeFoodIds('1m081.1m24p.1m28u')).toEqual(['2706337', '2708809', '2708958']);
    });

    it('falls back safely for non-numeric IDs and deduplicates decoded IDs', () => {
        const encoded = encodeFoodIds(['custom-1', '2706337', 'custom-1']);
        expect(encoded).toBe('_custom-1.1m081._custom-1');
        expect(decodeFoodIds(encoded)).toEqual(['custom-1', '2706337']);
        expect(decodeFoodId('bad!token')).toBeNull();
    });

    it('omits defaults when building query params and avoids percent-encoding delimiters', () => {
        const defaults = createDefaultTargets();
        const search = applyUrlSearchParams('', {
            foodIds: [],
            targetKcal: 2000,
            targets: defaults,
        });
        expect(search).toBe('');

        const customSearch = applyUrlSearchParams('utm_source=test', {
            foodIds: ['2706337', '2708809'],
            targetKcal: 2400,
            targets: defaults,
        });
        expect(customSearch).toBe('utm_source=test&f=1m081.1m24p&k=2400');
        expect(customSearch).not.toContain('%');
    });

    it('encodes and decodes only modified nutrient targets', () => {
        const targets = createDefaultTargets();
        expect(encodeTargetsDiff(targets)).toBe('');

        targets.protein = { min: 80, max: 180 };
        targets.sodium = { min: 0, max: 1500 };

        const encoded = encodeTargetsDiff(targets);
        expect(encoded).toBe('pr-80-180.na-0-1500');
        expect(decodeTargetsDiff(encoded)).toEqual({
            protein: { min: 80, max: 180 },
            sodium: { min: 0, max: 1500 },
        });
    });

    it('restores state from URL search params and skips unknown or malformed entries', () => {
        const parsed = parseUrlSearchParams(
            '?f=1m081.invalidid.1m28u&k=2500&g=pr-90-190.badentry',
            resolveSample
        );

        expect(parsed.foods.map((f) => f.id)).toEqual(['2706337', '2708958']);
        expect(parsed.targetKcal).toBe(2500);
        expect(parsed.targets.protein).toEqual({ min: 90, max: 190 });
        expect(parsed.targets.carbs).toEqual({ min: 225, max: 325 });
    });

    it('builds full share URLs cleanly', () => {
        const targets = createDefaultTargets();
        targets.fiber = { min: 35, max: 60 };

        const url = buildShareUrl('https://example.com/app/?f=old&utm=1#top', {
            foodIds: ['2706337'],
            targetKcal: 2000,
            targets,
        });

        expect(url).toBe('https://example.com/app/?f=1m081&utm=1&g=fi-35-60#top');
    });

    it('encodes and decodes comparison groups and group names', () => {
        const search = applyUrlSearchParams('', {
            foodIds: ['2706337', '2708809'],
            nameA: 'Seafood Mix',
            foodIdsB: ['2708958'],
            nameB: 'Rice Bowl',
            isComparing: true,
            targetKcal: 2000,
        });

        expect(search).toBe('f=1m081.1m24p&n=Seafood+Mix&f2=1m28u&n2=Rice+Bowl');

        const parsed = parseUrlSearchParams(`?${search}`, resolveSample);
        expect(parsed.isComparing).toBe(true);
        expect(parsed.foods.map((f) => f.id)).toEqual(['2706337', '2708809']);
        expect(parsed.nameA).toBe('Seafood Mix');
        expect(parsed.foodsB.map((f) => f.id)).toEqual(['2708958']);
        expect(parsed.nameB).toBe('Rice Bowl');
    });
});
