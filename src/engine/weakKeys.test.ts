import { describe, expect, it } from 'vitest';

import type { KeyStat } from '../types/db';
import { detectWeakKeys } from './weakKeys';

describe('detectWeakKeys', () => {
  const sampleStats: KeyStat[] = [
    {
      key: 'A',
      correctCount: 8,
      incorrectCount: 2,
      updatedAt: 100,
    },
    {
      key: 'S',
      correctCount: 5,
      incorrectCount: 5,
      updatedAt: 100,
    },
    {
      key: 'D',
      correctCount: 3,
      incorrectCount: 7,
      updatedAt: 100,
    },
    {
      key: 'F',
      correctCount: 3,
      incorrectCount: 1,
      updatedAt: 100,
    },
    {
      key: 'J',
      correctCount: 10,
      incorrectCount: 0,
      updatedAt: 100,
    },
  ];

  it('returns INSUFFICIENT_DATA when no key meets minimum attempts', () => {
    const result = detectWeakKeys(sampleStats, 15);

    expect(result).toEqual({
      status: 'INSUFFICIENT_DATA',
      weakKeys: [],
    });
  });

  it('excludes keys with fewer than minimum attempts', () => {
    const result = detectWeakKeys(sampleStats);

    expect(result.status).toBe('READY');
    expect(result.weakKeys.some((stat) => stat.key === 'F')).toBe(false);
  });

  it('detects keys with accuracy below 85%', () => {
    const result = detectWeakKeys(sampleStats);

    expect(result.weakKeys.map((stat) => stat.key)).toEqual(['D', 'S', 'A']);
  });

  it('sorts weak keys from lowest accuracy to highest', () => {
    const result = detectWeakKeys(sampleStats);

    expect(result.weakKeys[0].accuracy).toBe(30);
    expect(result.weakKeys[1].accuracy).toBe(50);
    expect(result.weakKeys[2].accuracy).toBe(80);
  });

  it('calculates accuracy correctly', () => {
    const result = detectWeakKeys(sampleStats);

    expect(result.weakKeys[0]).toMatchObject({
      key: 'D',
      correct: 3,
      incorrect: 7,
      totalAttempts: 10,
      accuracy: 30,
    });
  });

  it('returns READY with an empty list when no weak keys exist', () => {
    const strongStats: KeyStat[] = [
      {
        key: 'A',
        correctCount: 18,
        incorrectCount: 2,
        updatedAt: 100,
      },
    ];

    const result = detectWeakKeys(strongStats);

    expect(result).toEqual({
      status: 'READY',
      weakKeys: [],
    });
  });

  it('supports a custom minimum attempt threshold', () => {
    const result = detectWeakKeys(sampleStats, 10);

    expect(result.weakKeys.map((stat) => stat.key)).toEqual(['D', 'S', 'A']);
  });
});
