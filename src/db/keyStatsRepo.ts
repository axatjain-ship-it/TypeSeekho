import type { KeyStat } from '../types/db';
import { db } from './index';

export interface KeyOutcome {
  key: string;
  correct: number;
  incorrect: number;
}

/**
 * Atomically adds key outcomes to the cumulative key statistics.
 *
 * Existing counts are incremented; new keys are inserted.
 * All updates in one call are committed together.
 */
export async function recordKeyOutcomes(outcomes: KeyOutcome[]): Promise<void> {
  if (outcomes.length === 0) return;

  await db.transaction('rw', db.keyStats, async () => {
    for (const outcome of outcomes) {
      const existing = await db.keyStats.get(outcome.key);

      const updated: KeyStat = {
        key: outcome.key,
        correctCount: (existing?.correctCount ?? 0) + outcome.correct,
        incorrectCount: (existing?.incorrectCount ?? 0) + outcome.incorrect,
        updatedAt: Date.now(),
      };

      await db.keyStats.put(updated);
    }
  });
}

/**
 * Returns statistics for all recorded keys.
 */
export async function getAllKeyStats(): Promise<KeyStat[]> {
  return db.keyStats.toArray();
}
