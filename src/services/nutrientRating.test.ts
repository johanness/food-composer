import { describe, it, expect } from 'vitest';
import { getNutrientRating, summarizeGroupRating } from './nutrientRating';

describe('nutrientRating', () => {
    it('rates values inside [min, max] as optimal emerald', () => {
        const rating = getNutrientRating(100, 50, 175, 'strict');
        expect(rating.status).toBe('optimal');
        expect(rating.score).toBe(1);
        expect(rating.hue).toBe(152);
    });

    it('uses a smooth gradient below min rather than a hard single color', () => {
        const zero = getNutrientRating(0, 100, 200, 'strict');
        const half = getNutrientRating(50, 100, 200, 'strict');
        const almost = getNutrientRating(95, 100, 200, 'strict');

        expect(zero.status).toBe('low');
        expect(half.status).toBe('low');
        expect(almost.status).toBe('low');

        expect(zero.hue).toBeLessThan(half.hue);
        expect(half.hue).toBeLessThan(almost.hue);
        expect(almost.score).toBeGreaterThan(half.score);
        expect(half.score).toBeGreaterThan(zero.score);
    });

    it('gradually transitions strict upper-limit excesses from yellow-amber to red', () => {
        const slightlyOver = getNutrientRating(210, 0, 200, 'strict');
        const moderatelyOver = getNutrientRating(300, 0, 200, 'strict');
        const farOver = getNutrientRating(500, 0, 200, 'strict');

        expect(slightlyOver.status).toBe('high');
        expect(slightlyOver.hue).toBeGreaterThan(moderatelyOver.hue);
        expect(moderatelyOver.hue).toBeGreaterThan(farOver.hue);
        expect(farOver.hue).toBe(0);
    });

    it('keeps advisory nutrients (such as Vitamin C) in emerald-teal above max instead of red', () => {
        const vitaminC = getNutrientRating(3500, 90, 2000, 'advisory');
        expect(vitaminC.status).toBe('abundant');
        expect(vitaminC.score).toBe(1);
        expect(vitaminC.hue).toBeGreaterThanOrEqual(152);
        expect(vitaminC.hue).toBeLessThanOrEqual(174);
    });

    it('summarizes group ratings for collapsed nutrient categories', () => {
        const summary = summarizeGroupRating([
            getNutrientRating(100, 50, 150, 'strict'),
            getNutrientRating(3000, 90, 2000, 'advisory'),
            getNutrientRating(20, 100, 200, 'strict'),
        ]);

        expect(summary.totalCount).toBe(3);
        expect(summary.inRangeCount).toBe(2);
        expect(summary.averageScore).toBeGreaterThan(0.7);
        expect(summary.averageScore).toBeLessThan(0.9);
    });
});
