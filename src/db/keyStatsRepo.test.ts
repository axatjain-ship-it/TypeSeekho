import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { db } from './index';
import { getAllKeyStats, recordKeyOutcomes } from './keyStatsRepo';

describe('Key Statistics Repository', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('inserts statistics for new keys', async () => {
    await recordKeyOutcomes([
      { key: 'a', correct: 8, incorrect: 2 },
      { key: 'b', correct: 5, incorrect: 1 },
    ]);

    const stats = await getAllKeyStats();

    expect(stats).toHaveLength(2);
    expect(stats).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'a',
          correctCount: 8,
          incorrectCount: 2,
        }),
        expect.objectContaining({
          key: 'b',
          correctCount: 5,
          incorrectCount: 1,
        }),
      ]),
    );
  });

  it('accumulates outcomes across multiple calls', async () => {
    await recordKeyOutcomes([{ key: 'a', correct: 8, incorrect: 2 }]);

    await recordKeyOutcomes([{ key: 'a', correct: 5, incorrect: 3 }]);

    const stats = await getAllKeyStats();
    const keyA = stats.find((stat) => stat.key === 'a');

    expect(keyA).toBeDefined();
    expect(keyA?.correctCount).toBe(13);
    expect(keyA?.incorrectCount).toBe(5);
  });

  it('accumulates duplicate keys within the same call', async () => {
    await recordKeyOutcomes([
      { key: 'a', correct: 3, incorrect: 1 },
      { key: 'a', correct: 4, incorrect: 2 },
    ]);

    const stats = await getAllKeyStats();
    const keyA = stats.find((stat) => stat.key === 'a');

    expect(keyA?.correctCount).toBe(7);
    expect(keyA?.incorrectCount).toBe(3);
  });

  it('returns an empty array when no key statistics exist', async () => {
    const stats = await getAllKeyStats();

    expect(stats).toEqual([]);
  });

  it('does nothing when outcomes are empty', async () => {
    await recordKeyOutcomes([]);

    const stats = await getAllKeyStats();

    expect(stats).toEqual([]);
  });
});
