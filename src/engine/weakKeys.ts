import type { KeyStat } from '../types/db';

export type WeakKeyDetectionStatus = 'READY' | 'INSUFFICIENT_DATA';

export interface WeakKeyAnalysis {
  key: string;
  correct: number;
  incorrect: number;
  totalAttempts: number;
  accuracy: number;
}

export interface WeakKeyDetectionResult {
  status: WeakKeyDetectionStatus;
  weakKeys: WeakKeyAnalysis[];
}

const WEAK_KEY_ACCURACY_THRESHOLD = 85;

export function detectWeakKeys(
  keyStats: KeyStat[],
  minAttempts = 5,
): WeakKeyDetectionResult {
  const eligibleKeys = keyStats.filter(
    (stat) => stat.correctCount + stat.incorrectCount >= minAttempts,
  );

  if (eligibleKeys.length === 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      weakKeys: [],
    };
  }

  const weakKeys = eligibleKeys
    .map((stat): WeakKeyAnalysis => {
      const totalAttempts = stat.correctCount + stat.incorrectCount;

      return {
        key: stat.key,
        correct: stat.correctCount,
        incorrect: stat.incorrectCount,
        totalAttempts,
        accuracy: (stat.correctCount / totalAttempts) * 100,
      };
    })
    .filter((stat) => stat.accuracy < WEAK_KEY_ACCURACY_THRESHOLD)
    .sort((a, b) => a.accuracy - b.accuracy || a.key.localeCompare(b.key));

  return {
    status: 'READY',
    weakKeys,
  };
}
