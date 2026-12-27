import type { UpperLimitMode } from '../constants/nutrients';

export type RatingStatus = 'low' | 'optimal' | 'abundant' | 'high';

export interface NutrientRating {
    status: RatingStatus;
    score: number; // 0..1 where 1 is optimal
    hue: number;
    barColor: string;
    barGradient: string;
    textColorLight: string;
    textColorDark: string;
}

export interface GroupRatingSummary {
    totalCount: number;
    inRangeCount: number;
    averageScore: number;
    hue: number;
    badgeColorLight: string;
    badgeColorDark: string;
    dotColor: string;
}

function clamp(val: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, val));
}

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * clamp(t, 0, 1);
}

function buildRatingFromHue(status: RatingStatus, score: number, hue: number): NutrientRating {
    const roundedHue = Math.round(hue);
    const tailHue = Math.round(clamp(roundedHue + (status === 'high' ? 14 : -10), 0, 190));

    return {
        status,
        score,
        hue: roundedHue,
        barColor: `hsl(${roundedHue} 78% 48%)`,
        barGradient: `linear-gradient(90deg, hsl(${tailHue} 76% 44%), hsl(${roundedHue} 82% 52%))`,
        textColorLight: `hsl(${roundedHue} 75% 34%)`,
        textColorDark: `hsl(${roundedHue} 82% 64%)`,
    };
}

/**
 * Computes a smooth, multi-stop color rating for a nutrient against its min/max targets.
 * Nutrients with `upperLimit === 'advisory'` (such as water-soluble vitamins) stay in the
 * emerald-teal spectrum above `max` instead of turning red.
 */
export function getNutrientRating(
    current: number,
    min: number,
    max: number,
    upperLimit: UpperLimitMode = 'strict'
): NutrientRating {
    if (min > 0 && current < min) {
        const ratio = clamp(current / min, 0, 1);
        const hue = ratio < 0.5
            ? lerp(22, 45, ratio / 0.5)
            : lerp(45, 118, (ratio - 0.5) / 0.5);
        const score = lerp(0.15, 0.92, ratio);
        return buildRatingFromHue('low', score, hue);
    }

    if (max > 0 && current > max) {
        const excessRatio = (current - max) / max;

        if (upperLimit === 'advisory') {
            const hue = lerp(154, 174, clamp(excessRatio, 0, 1));
            return buildRatingFromHue('abundant', 1, hue);
        }

        // Smooth transition from yellow-lime -> amber -> orange -> red as excess grows
        let hue: number;
        let score: number;
        if (excessRatio <= 0.25) {
            const t = excessRatio / 0.25;
            hue = lerp(74, 42, t);
            score = lerp(0.9, 0.65, t);
        } else if (excessRatio <= 0.75) {
            const t = (excessRatio - 0.25) / 0.5;
            hue = lerp(42, 18, t);
            score = lerp(0.65, 0.35, t);
        } else {
            const t = clamp((excessRatio - 0.75) / 0.75, 0, 1);
            hue = lerp(18, 0, t);
            score = lerp(0.35, 0.08, t);
        }
        return buildRatingFromHue('high', score, hue);
    }

    return buildRatingFromHue('optimal', 1, 152);
}

export function summarizeGroupRating(ratings: readonly NutrientRating[]): GroupRatingSummary {
    if (ratings.length === 0) {
        return {
            totalCount: 0,
            inRangeCount: 0,
            averageScore: 1,
            hue: 152,
            badgeColorLight: 'hsl(152 75% 34%)',
            badgeColorDark: 'hsl(152 82% 64%)',
            dotColor: 'hsl(152 78% 48%)',
        };
    }

    let sumScore = 0;
    let inRangeCount = 0;

    for (const r of ratings) {
        sumScore += r.score;
        if (r.status === 'optimal' || r.status === 'abundant') {
            inRangeCount += 1;
        }
    }

    const averageScore = sumScore / ratings.length;
    const hue = averageScore >= 0.95
        ? 152
        : averageScore >= 0.65
            ? lerp(45, 140, (averageScore - 0.65) / 0.3)
            : lerp(12, 45, clamp(averageScore / 0.65, 0, 1));
    const roundedHue = Math.round(hue);

    return {
        totalCount: ratings.length,
        inRangeCount,
        averageScore,
        hue: roundedHue,
        badgeColorLight: `hsl(${roundedHue} 75% 34%)`,
        badgeColorDark: `hsl(${roundedHue} 82% 64%)`,
        dotColor: `hsl(${roundedHue} 78% 48%)`,
    };
}
