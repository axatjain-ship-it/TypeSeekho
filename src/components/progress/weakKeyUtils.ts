export type AccuracyLevel = 'high' | 'medium' | 'weak' | 'neutral';

export function getAccuracyLevel(
  accuracy: number,
  totalAttempts: number,
): AccuracyLevel {
  if (totalAttempts <= 0 || !Number.isFinite(accuracy)) {
    return 'neutral';
  }

  if (accuracy > 90) {
    return 'high';
  }

  if (accuracy >= 80) {
    return 'medium';
  }

  return 'weak';
}

export function getWeakKeyColorClass(
  accuracy: number,
  totalAttempts: number,
): string {
  return `weak-key-cell--${getAccuracyLevel(accuracy, totalAttempts)}`;
}
