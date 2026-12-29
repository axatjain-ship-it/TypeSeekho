import { describe, expect, it } from 'vitest';

import { aggregateKeyOutcomes } from './keyOutcomeAccumulator';
import type { KeyOutcomesMap } from './typingStateMachine';

describe('aggregateKeyOutcomes', () => {
  it('aggregates correct and incorrect keystrokes by key', () => {
    const simulatedSession: KeyOutcomesMap = {
      a: {
        correct: 10,
        incorrect: 0,
        corrected: 0,
      },
      s: {
        correct: 5,
        incorrect: 2,
        corrected: 0,
      },
    };

    const result = aggregateKeyOutcomes(simulatedSession);

    expect(result).toEqual([
      {
        key: 'a',
        correct: 10,
        incorrect: 0,
      },
      {
        key: 's',
        correct: 5,
        incorrect: 2,
      },
    ]);
  });

  it('returns an empty array for an empty session', () => {
    expect(aggregateKeyOutcomes({})).toEqual([]);
  });

  it('does not include corrected counts in the summary', () => {
    const session: KeyOutcomesMap = {
      a: {
        correct: 10,
        incorrect: 2,
        corrected: 1,
      },
    };

    const result = aggregateKeyOutcomes(session);

    expect(result).toEqual([
      {
        key: 'a',
        correct: 10,
        incorrect: 2,
      },
    ]);

    expect(result[0]).not.toHaveProperty('corrected');
  });
});
