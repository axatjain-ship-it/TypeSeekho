/**
 * Type definitions for TypeSeekho local database entities.
 */

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestAccuracy: number;
  bestWpm: number;
  stars: number;
  updatedAt: number;
}

export interface LessonAttempt {
  id: string;
  lessonId: string;
  wpm: number;
  accuracy: number;
  errorCount: number;
  durationMs: number;
  createdAt: number;
}

export interface PracticeSession {
  id: string;
  drillType: string;
  wpm: number;
  accuracy: number;
  durationMs: number;
  createdAt: number;
}

export interface GameSession {
  id: string;
  gameType: string;
  score: number;
  accuracy: number;
  durationMs: number;
  stageReached?: number;
  createdAt: number;
}

export interface TypingTest {
  id: string;
  durationSeconds: number;
  wpm: number;
  netWpm: number;
  accuracy: number;
  errorCount: number;
  createdAt: number;
}

export interface KeyStat {
  key: string;
  correctCount: number;
  incorrectCount: number;
  updatedAt: number;
}

export interface Achievement {
  achievementId: string;
  unlockedAt: number;
}

export interface Setting {
  key: string;
  value: unknown;
}
