import { db } from '../db';
import type {
  GameSession,
  KeyStat,
  LessonAttempt,
  LessonProgress,
  PracticeSession,
  TypingTest,
} from '../types/db';

export interface ProgressTimelineEntry {
  /** Calendar date in YYYY-MM-DD format. */
  date: string;
  wpm: number;
  accuracy: number;
}

export interface WeakKeySummary {
  key: string;
  correctCount: number;
  incorrectCount: number;
  totalAttempts: number;
  accuracy: number;
}

export interface ProgressSummary {
  totalLessonsCompleted: number;
  totalTestsTaken: number;
  bestWpm: number;
  averageAccuracy: number;
}

export interface ProgressEmptyState {
  /** True when no lesson attempts, tests, practice sessions, or games exist. */
  hasSessions: boolean;
  hasTests: boolean;
  hasLessonHistory: boolean;
  hasKeyStats: boolean;
  isEmpty: boolean;
}

export interface ProgressSnapshot {
  lessonProgress: LessonProgress[];
  lessonAttempts: LessonAttempt[];
  typingTests: TypingTest[];
  practiceSessions: PracticeSession[];
  gameSessions: GameSession[];
  keyStats: KeyStat[];
}

export interface ProgressData {
  summary: ProgressSummary;
  timeline: ProgressTimelineEntry[];
  weakKeys: WeakKeySummary[];
  emptyState: ProgressEmptyState;
}

/**
 * Converts a timestamp into a stable YYYY-MM-DD date.
 * UTC is used so the same stored timestamp always produces the same date.
 */
function formatDate(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

/**
 * Calculates accuracy from cumulative correct and incorrect keystrokes.
 */
function calculateKeyAccuracy(stat: KeyStat): number {
  const total = stat.correctCount + stat.incorrectCount;

  if (total === 0) return 0;

  return Number(((stat.correctCount / total) * 100).toFixed(2));
}

/**
 * Pure aggregation function.
 *
 * Receives database records and returns dashboard-ready progress data.
 * Keeping this function independent of Dexie makes it easy to unit test.
 */
export function aggregateProgress(snapshot: ProgressSnapshot): ProgressData {
  const completedLessons = snapshot.lessonProgress.filter(
    (lesson) => lesson.completed,
  );

  const totalLessonsCompleted = completedLessons.length;
  const totalTestsTaken = snapshot.typingTests.length;

  // Include recorded lesson bests, lesson attempts, practice WPM,
  // and typing-test net WPM when calculating the overall best.
  const wpmValues = [
    ...snapshot.lessonProgress.map((lesson) => lesson.bestWpm),
    ...snapshot.lessonAttempts.map((attempt) => attempt.wpm),
    ...snapshot.practiceSessions.map((session) => session.wpm),
    ...snapshot.typingTests.map((test) => test.netWpm),
  ].filter((wpm) => Number.isFinite(wpm) && wpm >= 0);

  const bestWpm = wpmValues.length > 0 ? Math.max(...wpmValues) : 0;

  // Average accuracy across recorded activity sessions.
  // Lesson progress bestAccuracy is excluded to avoid counting
  // summary records as additional attempts.
  const accuracyValues = [
    ...snapshot.lessonAttempts.map((attempt) => attempt.accuracy),
    ...snapshot.practiceSessions.map((session) => session.accuracy),
    ...snapshot.typingTests.map((test) => test.accuracy),
    ...snapshot.gameSessions.map((session) => session.accuracy),
  ].filter(
    (accuracy) => Number.isFinite(accuracy) && accuracy >= 0 && accuracy <= 100,
  );

  const accuracyTotal = accuracyValues.reduce(
    (total, accuracy) => total + accuracy,
    0,
  );

  const averageAccuracy =
    accuracyValues.length > 0
      ? Number((accuracyTotal / accuracyValues.length).toFixed(2))
      : 0;

  // Timeline contains individual sessions with an actual WPM value.
  // Game sessions are excluded because their schema does not store WPM.
  const timeline: ProgressTimelineEntry[] = [
    ...snapshot.lessonAttempts.map((attempt) => ({
      date: formatDate(attempt.createdAt),
      wpm: attempt.wpm,
      accuracy: attempt.accuracy,
      timestamp: attempt.createdAt,
    })),
    ...snapshot.practiceSessions.map((session) => ({
      date: formatDate(session.createdAt),
      wpm: session.wpm,
      accuracy: session.accuracy,
      timestamp: session.createdAt,
    })),
    ...snapshot.typingTests.map((test) => ({
      date: formatDate(test.createdAt),
      wpm: test.netWpm,
      accuracy: test.accuracy,
      timestamp: test.createdAt,
    })),
  ]
    .filter(
      (entry) =>
        Number.isFinite(entry.wpm) &&
        entry.wpm >= 0 &&
        Number.isFinite(entry.accuracy) &&
        entry.accuracy >= 0 &&
        entry.accuracy <= 100,
    )
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(({ date, wpm, accuracy }) => ({
      date,
      wpm,
      accuracy,
    }));

  // Include every key with recorded statistics, not only weak keys.
  // Weakest keys appear first.
  const weakKeys: WeakKeySummary[] = snapshot.keyStats
    .map((stat) => {
      const totalAttempts = stat.correctCount + stat.incorrectCount;

      return {
        key: stat.key,
        correctCount: stat.correctCount,
        incorrectCount: stat.incorrectCount,
        totalAttempts,
        accuracy: calculateKeyAccuracy(stat),
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy || a.key.localeCompare(b.key));

  const hasTests = snapshot.typingTests.length > 0;

  const hasLessonHistory = snapshot.lessonAttempts.length > 0;

  const hasSessions =
    hasTests ||
    hasLessonHistory ||
    snapshot.practiceSessions.length > 0 ||
    snapshot.gameSessions.length > 0;

  const hasKeyStats = snapshot.keyStats.length > 0;

  return {
    summary: {
      totalLessonsCompleted,
      totalTestsTaken,
      bestWpm,
      averageAccuracy,
    },
    timeline,
    weakKeys,
    emptyState: {
      hasSessions,
      hasTests,
      hasLessonHistory,
      hasKeyStats,
      isEmpty: !hasSessions && !hasKeyStats,
    },
  };
}

/**
 * Loads the user's local progress records from IndexedDB
 * and returns aggregated dashboard data.
 */
export async function getProgressData(): Promise<ProgressData> {
  const [
    lessonProgress,
    lessonAttempts,
    typingTests,
    practiceSessions,
    gameSessions,
    keyStats,
  ] = await Promise.all([
    db.lessonProgress.toArray(),
    db.lessonAttempts.toArray(),
    db.typingTests.toArray(),
    db.practiceSessions.toArray(),
    db.gameSessions.toArray(),
    db.keyStats.toArray(),
  ]);

  return aggregateProgress({
    lessonProgress,
    lessonAttempts,
    typingTests,
    practiceSessions,
    gameSessions,
    keyStats,
  });
}
