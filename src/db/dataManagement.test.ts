import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  clearAllUserData,
  DEFAULT_SETTINGS,
  exportUserDataJSON,
  importUserDataJSON,
} from './dataManagement';
import { db } from './index';

describe('Database Data Management', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  async function seedDatabase() {
    await Promise.all([
      db.lessonProgress.put({
        lessonId: 'lesson-1',
        completed: true,
        bestAccuracy: 95,
        bestWpm: 45,
        stars: 3,
        updatedAt: 1000,
      }),
      db.lessonAttempts.put({
        id: 'attempt-1',
        lessonId: 'lesson-1',
        wpm: 45,
        accuracy: 95,
        errorCount: 2,
        durationMs: 60000,
        createdAt: 1000,
      }),
      db.practiceSessions.put({
        id: 'practice-1',
        drillType: 'home-row',
        wpm: 40,
        accuracy: 92,
        durationMs: 30000,
        createdAt: 1000,
      }),
      db.gameSessions.put({
        id: 'game-1',
        gameType: 'catch-the-letter',
        score: 500,
        accuracy: 90,
        durationMs: 60000,
        createdAt: 1000,
      }),
      db.typingTests.put({
        id: 'test-1',
        durationSeconds: 60,
        wpm: 50,
        netWpm: 45,
        accuracy: 96,
        errorCount: 2,
        createdAt: 1000,
      }),
      db.keyStats.put({
        key: 'a',
        correctCount: 20,
        incorrectCount: 3,
        updatedAt: 1000,
      }),
      db.achievements.put({
        achievementId: 'first-lesson',
        unlockedAt: 1000,
      }),
      db.settings.put({
        key: 'theme',
        value: 'dark',
      }),
    ]);
  }

  it('exports populated database data as valid JSON', async () => {
    await seedDatabase();

    const json = await exportUserDataJSON();
    const backup = JSON.parse(json);

    expect(backup.formatVersion).toBe(1);
    expect(backup.exportedAt).toBeTruthy();

    expect(backup.data.lessonProgress).toHaveLength(1);
    expect(backup.data.lessonAttempts).toHaveLength(1);
    expect(backup.data.practiceSessions).toHaveLength(1);
    expect(backup.data.gameSessions).toHaveLength(1);
    expect(backup.data.typingTests).toHaveLength(1);
    expect(backup.data.keyStats).toHaveLength(1);
    expect(backup.data.achievements).toHaveLength(1);
    expect(backup.data.settings).toHaveLength(1);
  });

  it('clears all tables and restores default settings', async () => {
    await seedDatabase();

    await clearAllUserData();

    expect(await db.lessonProgress.count()).toBe(0);
    expect(await db.lessonAttempts.count()).toBe(0);
    expect(await db.practiceSessions.count()).toBe(0);
    expect(await db.gameSessions.count()).toBe(0);
    expect(await db.typingTests.count()).toBe(0);
    expect(await db.keyStats.count()).toBe(0);
    expect(await db.achievements.count()).toBe(0);

    expect(await db.settings.toArray()).toEqual(
      expect.arrayContaining(DEFAULT_SETTINGS),
    );
    expect(await db.settings.count()).toBe(DEFAULT_SETTINGS.length);
  });

  it('exports, clears, imports, and restores all user data', async () => {
    await seedDatabase();

    const backup = await exportUserDataJSON();

    await clearAllUserData();

    expect(await db.lessonProgress.count()).toBe(0);

    await importUserDataJSON(backup);

    expect(await db.lessonProgress.get('lesson-1')).toEqual({
      lessonId: 'lesson-1',
      completed: true,
      bestAccuracy: 95,
      bestWpm: 45,
      stars: 3,
      updatedAt: 1000,
    });

    expect(await db.lessonAttempts.count()).toBe(1);
    expect(await db.practiceSessions.count()).toBe(1);
    expect(await db.gameSessions.count()).toBe(1);
    expect(await db.typingTests.count()).toBe(1);
    expect(await db.keyStats.get('a')).toMatchObject({
      correctCount: 20,
      incorrectCount: 3,
    });
    expect(await db.achievements.get('first-lesson')).toBeDefined();
    expect(await db.settings.get('theme')).toEqual({
      key: 'theme',
      value: 'dark',
    });
  });

  it('rejects invalid JSON without changing existing data', async () => {
    await seedDatabase();

    await expect(importUserDataJSON('{invalid json')).rejects.toThrow(
      'not valid JSON',
    );

    expect(await db.lessonProgress.count()).toBe(1);
    expect(await db.settings.get('theme')).toEqual({
      key: 'theme',
      value: 'dark',
    });
  });

  it('rejects an unsupported backup version without changing data', async () => {
    await seedDatabase();

    const invalidBackup = JSON.stringify({
      formatVersion: 999,
      exportedAt: new Date().toISOString(),
      data: {},
    });

    await expect(importUserDataJSON(invalidBackup)).rejects.toThrow(
      'Unsupported backup format version',
    );

    expect(await db.lessonProgress.count()).toBe(1);
  });

  it('rejects malformed table records without changing existing data', async () => {
    await seedDatabase();

    const invalidBackup = JSON.stringify({
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        lessonProgress: [{ lessonId: 'lesson-1' }],
        lessonAttempts: [],
        practiceSessions: [],
        gameSessions: [],
        typingTests: [],
        keyStats: [],
        achievements: [],
        settings: [],
      },
    });

    await expect(importUserDataJSON(invalidBackup)).rejects.toThrow(
      'Invalid backup data in "lessonProgress"',
    );

    expect(await db.lessonProgress.count()).toBe(1);
    expect(await db.lessonProgress.get('lesson-1')).toBeDefined();
  });
});
