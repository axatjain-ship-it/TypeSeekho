import type { KeyOutcomesMap } from './typingStateMachine';

export interface KeyOutcomeSummary {
  key: string;
  correct: number;
  incorrect: number;
}

/**
 * Converts the typing session's per-key outcome map into
 * a summary array suitable for persistence.
 *
 * Corrected keystrokes are intentionally excluded because
 * the persistence format only requires correct and incorrect.
 */
export function aggregateKeyOutcomes(
  keyOutcomes: KeyOutcomesMap,
): KeyOutcomeSummary[] {
  return Object.entries(keyOutcomes).map(([key, outcome]) => ({
    key,
    correct: outcome.correct,
    incorrect: outcome.incorrect,
  }));
}
