import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { TypingTest } from '../types/db';
import { db } from './index';
import {
  getAllTypingTests,
  getTypingTestBest,
  saveTypingTest,
} from './testRepo';

const createTypingTest = (overrides: Partial<TypingTest> = {}): TypingTest => ({
  id: crypto.randomUUID(),
  durationSeconds: 60,
  wpm: 50,
  netWpm: 45,
  accuracy: 90,
  errorCount: 5,
  createdAt: Date.now(),
  ...overrides,
});

describe('Typing Test Repository', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('saves and retrieves a typing test', async () => {
    const test = createTypingTest();

    const savedId = await saveTypingTest(test);

    expect(savedId).toBe(test.id);

    const savedTest = await db.typingTests.get(test.id);

    expect(savedTest).toEqual(test);
  });

  it('returns all typing tests newest first', async () => {
    const olderTest = createTypingTest({
      id: 'test-1',
      createdAt: 1000,
    });

    const newerTest = createTypingTest({
      id: 'test-2',
      createdAt: 2000,
    });

    await saveTypingTest(olderTest);
    await saveTypingTest(newerTest);

    const tests = await getAllTypingTests();

    expect(tests).toHaveLength(2);
    expect(tests[0].id).toBe('test-2');
    expect(tests[1].id).toBe('test-1');
  });

  it('retrieves the best WPM and accuracy records independently', async () => {
    const fastestTest = createTypingTest({
      id: 'fastest',
      netWpm: 100,
      accuracy: 85,
      createdAt: 1000,
    });

    const mostAccurateTest = createTypingTest({
      id: 'most-accurate',
      netWpm: 70,
      accuracy: 99,
      createdAt: 2000,
    });

    const averageTest = createTypingTest({
      id: 'average',
      netWpm: 60,
      accuracy: 90,
      createdAt: 3000,
    });

    await saveTypingTest(fastestTest);
    await saveTypingTest(mostAccurateTest);
    await saveTypingTest(averageTest);

    const best = await getTypingTestBest();

    expect(best.bestWpm?.id).toBe('fastest');
    expect(best.bestWpm?.netWpm).toBe(100);

    expect(best.bestAccuracy?.id).toBe('most-accurate');
    expect(best.bestAccuracy?.accuracy).toBe(99);
  });

  it('returns null records when no typing tests exist', async () => {
    const best = await getTypingTestBest();

    expect(best).toEqual({
      bestWpm: null,
      bestAccuracy: null,
    });
  });
});
