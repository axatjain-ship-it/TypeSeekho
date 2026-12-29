export interface StarThresholds {
  oneStar: number;
  twoStars: number;
  threeStars: number;
}

export interface LessonScore {
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
}

export const DEFAULT_STAR_THRESHOLDS: StarThresholds = {
  oneStar: 70,
  twoStars: 85,
  threeStars: 95,
};

export function evaluateLessonScore(
  accuracy: number,
  customThresholds: StarThresholds = DEFAULT_STAR_THRESHOLDS,
): LessonScore {
  let stars: LessonScore['stars'];

  if (accuracy >= customThresholds.threeStars) {
    stars = 3;
  } else if (accuracy >= customThresholds.twoStars) {
    stars = 2;
  } else if (accuracy >= customThresholds.oneStar) {
    stars = 1;
  } else {
    stars = 0;
  }

  return {
    stars,
    passed: stars >= 2,
  };
}
