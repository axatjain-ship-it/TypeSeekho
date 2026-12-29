import { db } from '../db';
import type {
  Achievement,
  GameSession,
  LessonAttempt,
  LessonProgress,
  PracticeSession,
  TypingTest,
} from '../types/db';

export const ACHIEVEMENT_IDS = [
  'FIRST_STEP',
  'HOME_HERO',
  'SPEED_BRONZE',
  'SPEED_SILVER',
  'SPEED_GOLD',
  'ACCURACY_MASTER',
  'PRACTICE_WARRIOR',
  'ROCKET_PILOT',
  'DEDICATED_LEARNER',
] as const;

export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export interface AchievementSnapshot {
  lessonProgress: LessonProgress[];
  lessonAttempts: LessonAttempt[];
  practiceSessions: PracticeSession[];
  typingTests: TypingTest[];
  gameSessions: Array<GameSession & { stageReached?: number }>;
  achievements: Achievement[];
}

/** Pure evaluator: receives a snapshot and returns eligible, not-yet-earned IDs. */
export function getEligibleAchievementIds(
  snapshot: AchievementSnapshot,
): AchievementId[] {
  const completed = new Set(
    snapshot.lessonProgress
      .filter((item) => item.completed)
      .map((item) => item.lessonId),
  );
  const alreadyUnlocked = new Set(
    snapshot.achievements.map((item) => item.achievementId),
  );

  // Speed medals use the best available recorded lesson, lesson-attempt, or test net WPM.
  const bestWpm = Math.max(
    0,
    ...snapshot.lessonProgress.map((item) => item.bestWpm),
    ...snapshot.lessonAttempts.map((item) => item.wpm),
    ...snapshot.typingTests.map((item) => item.netWpm),
  );

  const allLessonsDone = Array.from(
    { length: 10 },
    (_, i) => `lesson-${i + 1}`,
  ).every((lessonId) => completed.has(lessonId));

  const rules: Record<AchievementId, boolean> = {
    FIRST_STEP: completed.has('lesson-1'),
    HOME_HERO: completed.has('lesson-2'),
    SPEED_BRONZE: bestWpm >= 30,
    SPEED_SILVER: bestWpm >= 50,
    SPEED_GOLD: bestWpm >= 70,
    ACCURACY_MASTER: snapshot.typingTests.some((test) => test.accuracy >= 98),
    PRACTICE_WARRIOR: snapshot.practiceSessions.length >= 10,
    ROCKET_PILOT: snapshot.gameSessions.some(
      (session) =>
        session.gameType === 'rocket-typing' &&
        (session.stageReached ?? 0) >= 3,
    ),
    DEDICATED_LEARNER: allLessonsDone,
  };

  return ACHIEVEMENT_IDS.filter((id) => rules[id] && !alreadyUnlocked.has(id));
}

/**
 * Reads local IndexedDB state, evaluates the pure rules, persists newly
 * unlocked badges, and returns only the IDs added during this call.
 */
export async function evaluateAndUnlockAchievements(): Promise<
  AchievementId[]
> {
  return db.transaction(
    'rw',
    [
      db.lessonProgress,
      db.lessonAttempts,
      db.practiceSessions,
      db.typingTests,
      db.gameSessions,
      db.achievements,
    ],
    async () => {
      const [
        lessonProgress,
        lessonAttempts,
        practiceSessions,
        typingTests,
        gameSessions,
        achievements,
      ] = await Promise.all([
        db.lessonProgress.toArray(),
        db.lessonAttempts.toArray(),
        db.practiceSessions.toArray(),
        db.typingTests.toArray(),
        db.gameSessions.toArray(),
        db.achievements.toArray(),
      ]);

      const newlyUnlocked = getEligibleAchievementIds({
        lessonProgress,
        lessonAttempts,
        practiceSessions,
        typingTests,
        gameSessions,
        achievements,
      });

      if (newlyUnlocked.length === 0) return [];

      await db.achievements.bulkAdd(
        newlyUnlocked.map((achievementId) => ({
          achievementId,
          unlockedAt: Date.now(),
        })),
      );
      return newlyUnlocked;
    },
  );
}
