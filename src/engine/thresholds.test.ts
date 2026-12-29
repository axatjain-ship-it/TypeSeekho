import { describe, expect, it } from 'vitest';

import { DEFAULT_STAR_THRESHOLDS, evaluateLessonScore } from './thresholds';

describe('evaluateLessonScore', () => {
  it('returns 0 stars and fails at 69.9% accuracy', () => {
    expect(evaluateLessonScore(69.9)).toEqual({
      stars: 0,
      passed: false,
    });
  });

  it('returns 1 star and fails at 70% accuracy', () => {
    expect(evaluateLessonScore(70)).toEqual({
      stars: 1,
      passed: false,
    });
  });

  it('returns 2 stars and passes at 85% accuracy', () => {
    expect(evaluateLessonScore(85)).toEqual({
      stars: 2,
      passed: true,
    });
  });

  it('returns 3 stars and passes at 95% accuracy', () => {
    expect(evaluateLessonScore(95)).toEqual({
      stars: 3,
      passed: true,
    });
  });

  it('uses the default thresholds when none are provided', () => {
    expect(evaluateLessonScore(85)).toEqual({
      stars: 2,
      passed: true,
    });

    expect(DEFAULT_STAR_THRESHOLDS).toEqual({
      oneStar: 70,
      twoStars: 85,
      threeStars: 95,
    });
  });

  it('supports custom thresholds', () => {
    const customThresholds = {
      oneStar: 60,
      twoStars: 75,
      threeStars: 90,
    };

    expect(evaluateLessonScore(75, customThresholds)).toEqual({
      stars: 2,
      passed: true,
    });

    expect(evaluateLessonScore(60, customThresholds)).toEqual({
      stars: 1,
      passed: false,
    });
  });
});
