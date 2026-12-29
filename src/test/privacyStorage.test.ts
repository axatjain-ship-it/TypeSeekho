import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { db } from '../db';

const EXPECTED_TABLES = [
  'achievements',
  'gameSessions',
  'keyStats',
  'lessonAttempts',
  'lessonProgress',
  'practiceSessions',
  'settings',
  'typingTests',
].sort();

/**
 * Explicit allowlist of fields permitted in IndexedDB.
 * Any new persisted field requires a privacy review.
 */
const ALLOWED_FIELDS: Record<string, string[]> = {
  achievements: ['achievementId', 'unlockedAt'],

  gameSessions: [
    'id',
    'gameType',
    'score',
    'accuracy',
    'durationMs',
    'createdAt',
  ],

  keyStats: ['key', 'correctCount', 'incorrectCount', 'updatedAt'],

  lessonAttempts: [
    'id',
    'lessonId',
    'wpm',
    'accuracy',
    'errorCount',
    'durationMs',
    'createdAt',
  ],

  lessonProgress: [
    'lessonId',
    'completed',
    'bestAccuracy',
    'bestWpm',
    'stars',
    'updatedAt',
  ],

  practiceSessions: [
    'id',
    'drillType',
    'wpm',
    'accuracy',
    'durationMs',
    'createdAt',
  ],

  settings: ['key', 'value'],

  typingTests: [
    'id',
    'durationSeconds',
    'wpm',
    'netWpm',
    'accuracy',
    'errorCount',
    'createdAt',
  ],
};

const now = Date.now();

async function clearDatabase() {
  await Promise.all(db.tables.map((table) => table.clear()));
}

async function insertRepresentativeRecords() {
  await db.lessonProgress.put({
    lessonId: 'lesson-1',
    completed: true,
    bestAccuracy: 95,
    bestWpm: 45,
    stars: 3,
    updatedAt: now,
  });

  await db.lessonAttempts.put({
    id: 'attempt-1',
    lessonId: 'lesson-1',
    wpm: 45,
    accuracy: 95,
    errorCount: 2,
    durationMs: 60000,
    createdAt: now,
  });

  await db.practiceSessions.put({
    id: 'practice-1',
    drillType: 'home-row',
    wpm: 40,
    accuracy: 92,
    durationMs: 60000,
    createdAt: now,
  });

  await db.gameSessions.put({
    id: 'game-1',
    gameType: 'word-rush',
    score: 120,
    accuracy: 90,
    durationMs: 60000,
    createdAt: now,
  });

  await db.typingTests.put({
    id: 'test-1',
    durationSeconds: 60,
    wpm: 50,
    netWpm: 48,
    accuracy: 96,
    errorCount: 2,
    createdAt: now,
  });

  await db.keyStats.put({
    key: 'a',
    correctCount: 100,
    incorrectCount: 5,
    updatedAt: now,
  });

  await db.achievements.put({
    achievementId: 'first-lesson',
    unlockedAt: now,
  });

  await db.settings.bulkPut([
    { key: 'theme', value: 'system' },
    { key: 'soundEnabled', value: true },
    { key: 'testDuration', value: 60 },
    { key: 'difficulty', value: 'beginner' },
  ]);
}

describe('Storage privacy audit', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }

    await clearDatabase();
  });

  afterEach(async () => {
    await clearDatabase();
  });

  it('contains only the expected database tables', () => {
    const actualTables = db.tables.map((table) => table.name).sort();

    expect(actualTables).toEqual(EXPECTED_TABLES);

    const forbiddenTableNames = actualTables.filter((name) =>
      /prompt|typed.?text|keystroke|key.?log|input.?log|text.?log/i.test(name),
    );

    expect(forbiddenTableNames).toEqual([]);
  });

  it('stores only approved fields and no raw typed content or prompts', async () => {
    await insertRepresentativeRecords();

    for (const table of db.tables) {
      const records = await table.toArray();
      const allowedFields = ALLOWED_FIELDS[table.name];

      expect(
        allowedFields,
        `Missing privacy rules for ${table.name}`,
      ).toBeDefined();

      for (const record of records) {
        const actualFields = Object.keys(record).sort();
        const expectedFields = [...allowedFields].sort();

        expect(
          actualFields,
          `Unexpected fields found in ${table.name}`,
        ).toEqual(expectedFields);

        const privateContentFields = actualFields.filter((field) =>
          /prompt|typed.?text|raw.?text|content|keystroke|key.?log|input.?log/i.test(
            field,
          ),
        );

        expect(
          privateContentFields,
          `Potentially private text found in ${table.name}`,
        ).toEqual([]);
      }
    }
  });

  it('stores performance metrics and timestamps as numbers', async () => {
    await insertRepresentativeRecords();

    const numericFields = [
      'bestAccuracy',
      'bestWpm',
      'stars',
      'wpm',
      'accuracy',
      'errorCount',
      'durationMs',
      'score',
      'correctCount',
      'incorrectCount',
      'durationSeconds',
      'netWpm',
      'createdAt',
      'updatedAt',
      'unlockedAt',
    ];

    for (const table of db.tables) {
      const records = await table.toArray();

      for (const record of records) {
        for (const field of numericFields) {
          if (field in record) {
            expect(
              typeof record[field],
              `${table.name}.${field} should be numeric`,
            ).toBe('number');
          }
        }
      }
    }
  });
});
