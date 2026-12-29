import Dexie, { type Table } from 'dexie';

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

/**
 * TypeSeekho local database.
 *
 * Schema changes should be introduced through new Dexie versions.
 * Never change an existing released version's schema in place.
 */
export class TypeSeekhoDB extends Dexie {
  lessonProgress!: Table<LessonProgress, string>;
  lessonAttempts!: Table<LessonAttempt, string>;
  practiceSessions!: Table<PracticeSession, string>;
  gameSessions!: Table<GameSession, string>;
  typingTests!: Table<TypingTest, string>;
  keyStats!: Table<KeyStat, string>;
  achievements!: Table<Achievement, string>;
  settings!: Table<Setting, string>;

  constructor() {
    super('TypeSeekhoDB');

    this.version(1).stores({
      // Primary key: lessonId
      lessonProgress: 'lessonId, completed, updatedAt',

      // Primary key: id
      lessonAttempts: 'id, lessonId, createdAt',

      // Primary key: id
      practiceSessions: 'id, drillType, createdAt',

      // Primary key: id
      gameSessions: 'id, gameType, createdAt',

      // Primary key: id
      typingTests: 'id, createdAt',

      // Primary key: key
      keyStats: 'key, updatedAt',

      // Primary key: achievementId
      achievements: 'achievementId, unlockedAt',

      // Primary key: key
      settings: 'key',
    });

    /**
     * Version 2:
     * Add an index on gameSessions.score to support
     * sorting game sessions by score.
     *
     * Existing records are preserved during migration.
     */
    this.version(2).stores({
      gameSessions: 'id, gameType, score, createdAt',
    });
  }
}

/** Shared database instance used by the application. */
export const db = new TypeSeekhoDB();
