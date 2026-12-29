import type { TypingTest } from '../types/db';
import { db } from './index';

/**
 * Saves a completed typing test.
 * Returns the saved test's ID.
 */
export async function saveTypingTest(test: TypingTest): Promise<string> {
  await db.typingTests.add(test);
  return test.id;
}

/**
 * Returns all typing tests, newest first.
 */
export async function getAllTypingTests(): Promise<TypingTest[]> {
  return db.typingTests.orderBy('createdAt').reverse().toArray();
}

/**
 * Returns the best net WPM and accuracy records independently.
 * Returns null for either record when no tests exist.
 */
export async function getTypingTestBest(): Promise<{
  bestWpm: TypingTest | null;
  bestAccuracy: TypingTest | null;
}> {
  const tests = await getAllTypingTests();

  if (tests.length === 0) {
    return {
      bestWpm: null,
      bestAccuracy: null,
    };
  }

  const bestWpm = tests.reduce((best, current) =>
    current.netWpm > best.netWpm ? current : best,
  );

  const bestAccuracy = tests.reduce((best, current) =>
    current.accuracy > best.accuracy ? current : best,
  );

  return {
    bestWpm,
    bestAccuracy,
  };
}
