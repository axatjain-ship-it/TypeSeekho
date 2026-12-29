import type {
  Achievement,
  GameSession,
  KeyStat,
  LessonAttempt,
  LessonProgress,
  PracticeSession,
  Setting,
  TypingTest,
} from '../types/db';
import { db } from './index';

const BACKUP_FORMAT_VERSION = 1;

export const DEFAULT_SETTINGS: Setting[] = [
  { key: 'theme', value: 'system' },
  { key: 'soundEnabled', value: true },
  { key: 'testDuration', value: 60 },
  { key: 'difficulty', value: 'beginner' },
];

interface UserDataBackup {
  formatVersion: number;
  exportedAt: string;
  data: {
    lessonProgress: LessonProgress[];
    lessonAttempts: LessonAttempt[];
    practiceSessions: PracticeSession[];
    gameSessions: GameSession[];
    typingTests: TypingTest[];
    keyStats: KeyStat[];
    achievements: Achievement[];
    settings: Setting[];
  };
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function hasFields(
  value: unknown,
  fields: Record<string, (field: unknown) => boolean>,
): value is UnknownRecord {
  return (
    isRecord(value) &&
    Object.entries(fields).every(([key, validate]) => validate(value[key]))
  );
}

function isLessonProgress(value: unknown): value is LessonProgress {
  return hasFields(value, {
    lessonId: isString,
    completed: (field) => typeof field === 'boolean',
    bestAccuracy: isNumber,
    bestWpm: isNumber,
    stars: isNumber,
    updatedAt: isNumber,
  });
}

function isLessonAttempt(value: unknown): value is LessonAttempt {
  return hasFields(value, {
    id: isString,
    lessonId: isString,
    wpm: isNumber,
    accuracy: isNumber,
    errorCount: isNumber,
    durationMs: isNumber,
    createdAt: isNumber,
  });
}

function isPracticeSession(value: unknown): value is PracticeSession {
  return hasFields(value, {
    id: isString,
    drillType: isString,
    wpm: isNumber,
    accuracy: isNumber,
    durationMs: isNumber,
    createdAt: isNumber,
  });
}

function isGameSession(value: unknown): value is GameSession {
  return hasFields(value, {
    id: isString,
    gameType: isString,
    score: isNumber,
    accuracy: isNumber,
    durationMs: isNumber,
    createdAt: isNumber,
  });
}

function isTypingTest(value: unknown): value is TypingTest {
  return hasFields(value, {
    id: isString,
    durationSeconds: isNumber,
    wpm: isNumber,
    netWpm: isNumber,
    accuracy: isNumber,
    errorCount: isNumber,
    createdAt: isNumber,
  });
}

function isKeyStat(value: unknown): value is KeyStat {
  return hasFields(value, {
    key: isString,
    correctCount: isNumber,
    incorrectCount: isNumber,
    updatedAt: isNumber,
  });
}

function isAchievement(value: unknown): value is Achievement {
  return hasFields(value, {
    achievementId: isString,
    unlockedAt: isNumber,
  });
}

function isSetting(value: unknown): value is Setting {
  return hasFields(value, {
    key: isString,
    value: () => true,
  });
}

function isArrayOf<T>(
  value: unknown,
  validator: (item: unknown) => item is T,
): value is T[] {
  return Array.isArray(value) && value.every(validator);
}

function hasUniqueKeys<T>(
  records: T[],
  getKey: (record: T) => string,
): boolean {
  const keys = records.map(getKey);
  return new Set(keys).size === keys.length;
}

function validateBackup(value: unknown): UserDataBackup {
  if (!isRecord(value)) {
    throw new Error('Invalid backup: expected a JSON object.');
  }

  if (value.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error('Unsupported backup format version.');
  }

  if (
    typeof value.exportedAt !== 'string' ||
    Number.isNaN(Date.parse(value.exportedAt))
  ) {
    throw new Error('Invalid backup export date.');
  }

  const data = value.data;

  if (!isRecord(data)) {
    throw new Error('Invalid backup: missing data section.');
  }

  if (!isArrayOf(data.lessonProgress, isLessonProgress)) {
    throw new Error('Invalid backup data in "lessonProgress".');
  }

  if (!isArrayOf(data.lessonAttempts, isLessonAttempt)) {
    throw new Error('Invalid backup data in "lessonAttempts".');
  }

  if (!isArrayOf(data.practiceSessions, isPracticeSession)) {
    throw new Error('Invalid backup data in "practiceSessions".');
  }

  if (!isArrayOf(data.gameSessions, isGameSession)) {
    throw new Error('Invalid backup data in "gameSessions".');
  }

  if (!isArrayOf(data.typingTests, isTypingTest)) {
    throw new Error('Invalid backup data in "typingTests".');
  }

  if (!isArrayOf(data.keyStats, isKeyStat)) {
    throw new Error('Invalid backup data in "keyStats".');
  }

  if (!isArrayOf(data.achievements, isAchievement)) {
    throw new Error('Invalid backup data in "achievements".');
  }

  if (!isArrayOf(data.settings, isSetting)) {
    throw new Error('Invalid backup data in "settings".');
  }

  const backup = value as unknown as UserDataBackup;

  const uniqueChecks = [
    hasUniqueKeys(backup.data.lessonProgress, (item) => item.lessonId),
    hasUniqueKeys(backup.data.lessonAttempts, (item) => item.id),
    hasUniqueKeys(backup.data.practiceSessions, (item) => item.id),
    hasUniqueKeys(backup.data.gameSessions, (item) => item.id),
    hasUniqueKeys(backup.data.typingTests, (item) => item.id),
    hasUniqueKeys(backup.data.keyStats, (item) => item.key),
    hasUniqueKeys(backup.data.achievements, (item) => item.achievementId),
    hasUniqueKeys(backup.data.settings, (item) => item.key),
  ];

  if (uniqueChecks.some((isUnique) => !isUnique)) {
    throw new Error('Invalid backup: duplicate primary keys found.');
  }

  return backup;
}

/**
 * Clears all user data and restores default settings.
 */
export async function clearAllUserData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.lessonProgress,
      db.lessonAttempts,
      db.practiceSessions,
      db.gameSessions,
      db.typingTests,
      db.keyStats,
      db.achievements,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.lessonProgress.clear(),
        db.lessonAttempts.clear(),
        db.practiceSessions.clear(),
        db.gameSessions.clear(),
        db.typingTests.clear(),
        db.keyStats.clear(),
        db.achievements.clear(),
        db.settings.clear(),
      ]);

      await db.settings.bulkPut(DEFAULT_SETTINGS);
    },
  );
}

/**
 * Exports all user data as a versioned JSON backup string.
 */
export async function exportUserDataJSON(): Promise<string> {
  const [
    lessonProgress,
    lessonAttempts,
    practiceSessions,
    gameSessions,
    typingTests,
    keyStats,
    achievements,
    settings,
  ] = await Promise.all([
    db.lessonProgress.toArray(),
    db.lessonAttempts.toArray(),
    db.practiceSessions.toArray(),
    db.gameSessions.toArray(),
    db.typingTests.toArray(),
    db.keyStats.toArray(),
    db.achievements.toArray(),
    db.settings.toArray(),
  ]);

  const backup: UserDataBackup = {
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      lessonProgress,
      lessonAttempts,
      practiceSessions,
      gameSessions,
      typingTests,
      keyStats,
      achievements,
      settings,
    },
  };

  return JSON.stringify(backup, null, 2);
}

/**
 * Validates and imports a JSON backup.
 * Existing data is replaced only after the entire backup passes validation.
 */
export async function importUserDataJSON(jsonString: string): Promise<void> {
  let parsed: unknown;

  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('Invalid backup: the provided text is not valid JSON.');
  }

  // Validate before opening a write transaction.
  const backup = validateBackup(parsed);
  const { data } = backup;

  await db.transaction(
    'rw',
    [
      db.lessonProgress,
      db.lessonAttempts,
      db.practiceSessions,
      db.gameSessions,
      db.typingTests,
      db.keyStats,
      db.achievements,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.lessonProgress.clear(),
        db.lessonAttempts.clear(),
        db.practiceSessions.clear(),
        db.gameSessions.clear(),
        db.typingTests.clear(),
        db.keyStats.clear(),
        db.achievements.clear(),
        db.settings.clear(),
      ]);

      await Promise.all([
        db.lessonProgress.bulkPut(data.lessonProgress),
        db.lessonAttempts.bulkPut(data.lessonAttempts),
        db.practiceSessions.bulkPut(data.practiceSessions),
        db.gameSessions.bulkPut(data.gameSessions),
        db.typingTests.bulkPut(data.typingTests),
        db.keyStats.bulkPut(data.keyStats),
        db.achievements.bulkPut(data.achievements),
        db.settings.bulkPut(data.settings),
      ]);
    },
  );
}
