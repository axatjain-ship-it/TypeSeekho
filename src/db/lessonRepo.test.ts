import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { LessonAttempt } from '../types/db';
import { db } from './index';
import {
  getLessonProgress,
  isLessonUnlocked,
  saveLessonAttempt,
} from './lessonRepo';

describe('lessonRepo', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('unlocks lesson 2 after passing lesson 1 and preserves best results', async () => {
    expect(await isLessonUnlocked('lesson-1')).toBe(true);
    expect(await isLessonUnlocked('lesson-2')).toBe(false);

    const firstAttempt: LessonAttempt = {
      id: 'attempt-1',
      lessonId: 'lesson-1',
      wpm: 40,
      accuracy: 90,
      errorCount: 4,
      durationMs: 60000,
      createdAt: Date.now(),
    };

    await saveLessonAttempt(firstAttempt, 2, 40, 90);

    expect(await isLessonUnlocked('lesson-2')).toBe(true);

    const secondAttempt: LessonAttempt = {
      id: 'attempt-2',
      lessonId: 'lesson-1',
      wpm: 30,
      accuracy: 80,
      errorCount: 8,
      durationMs: 60000,
      createdAt: Date.now(),
    };

    const progress = await saveLessonAttempt(secondAttempt, 1, 30, 80);

    expect(progress).toMatchObject({
      lessonId: 'lesson-1',
      completed: true,
      bestWpm: 40,
      bestAccuracy: 90,
      stars: 2,
    });

    const savedProgress = await getLessonProgress('lesson-1');

    expect(savedProgress).toMatchObject({
      completed: true,
      bestWpm: 40,
      bestAccuracy: 90,
      stars: 2,
    });

    expect(await db.lessonAttempts.count()).toBe(2);
  });

  it('does not allow saving attempts for locked lessons', async () => {
    const attempt: LessonAttempt = {
      id: 'attempt-locked',
      lessonId: 'lesson-2',
      wpm: 20,
      accuracy: 90,
      errorCount: 2,
      durationMs: 60000,
      createdAt: Date.now(),
    };

    await expect(saveLessonAttempt(attempt, 2, 20, 90)).rejects.toThrow(
      'Lesson lesson-2 is locked.',
    );

    expect(await db.lessonAttempts.count()).toBe(0);
  });
});
