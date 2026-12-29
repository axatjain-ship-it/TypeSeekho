import { describe, expect, it } from 'vitest';

import {
  type AchievementSnapshot,
  getEligibleAchievementIds,
} from './achievements';

function snapshot(
  overrides: Partial<AchievementSnapshot> = {},
): AchievementSnapshot {
  return {
    lessonProgress: [],
    lessonAttempts: [],
    practiceSessions: [],
    typingTests: [],
    gameSessions: [],
    achievements: [],
    ...overrides,
  };
}

describe('achievement rules', () => {
  it('awards FIRST_STEP and HOME_HERO for completed lesson 1 and 2', () => {
    expect(
      getEligibleAchievementIds(
        snapshot({
          lessonProgress: [1, 2].map((id) => ({
            lessonId: `lesson-${id}`,
            completed: true,
            bestAccuracy: 90,
            bestWpm: 20,
            stars: 2,
            updatedAt: id,
          })),
        }),
      ),
    ).toEqual(expect.arrayContaining(['FIRST_STEP', 'HOME_HERO']));
  });

  it('awards all speed medals at 70 WPM', () => {
    expect(
      getEligibleAchievementIds(
        snapshot({
          lessonAttempts: [
            {
              id: 'a1',
              lessonId: 'lesson-2',
              wpm: 70,
              accuracy: 95,
              errorCount: 2,
              durationMs: 60_000,
              createdAt: 1,
            },
          ],
        }),
      ),
    ).toEqual(
      expect.arrayContaining(['SPEED_BRONZE', 'SPEED_SILVER', 'SPEED_GOLD']),
    );
  });

  it('requires a typing test with at least 98 percent accuracy', () => {
    const test = (accuracy: number) => ({
      id: 't1',
      durationSeconds: 60,
      wpm: 40,
      netWpm: 38,
      accuracy,
      errorCount: 1,
      createdAt: 1,
    });
    expect(
      getEligibleAchievementIds(snapshot({ typingTests: [test(97.99)] })),
    ).not.toContain('ACCURACY_MASTER');
    expect(
      getEligibleAchievementIds(snapshot({ typingTests: [test(98)] })),
    ).toContain('ACCURACY_MASTER');
  });

  it('awards PRACTICE_WARRIOR after ten practice sessions', () => {
    const practiceSessions = Array.from({ length: 10 }, (_, i) => ({
      id: `p${i}`,
      drillType: 'home-row',
      wpm: 25,
      accuracy: 95,
      durationMs: 30_000,
      createdAt: i,
    }));
    expect(getEligibleAchievementIds(snapshot({ practiceSessions }))).toContain(
      'PRACTICE_WARRIOR',
    );
  });

  it('awards ROCKET_PILOT at Stage 3 or later only for Rocket Typing', () => {
    const base = {
      id: 'g1',
      score: 100,
      accuracy: 95,
      durationMs: 60_000,
      createdAt: 1,
    };
    expect(
      getEligibleAchievementIds(
        snapshot({
          gameSessions: [
            { ...base, gameType: 'rocket-typing', stageReached: 2 },
          ],
        }),
      ),
    ).not.toContain('ROCKET_PILOT');
    expect(
      getEligibleAchievementIds(
        snapshot({
          gameSessions: [
            { ...base, gameType: 'rocket-typing', stageReached: 3 },
          ],
        }),
      ),
    ).toContain('ROCKET_PILOT');
  });

  it('awards DEDICATED_LEARNER only after all ten lessons are complete', () => {
    const lessons = Array.from({ length: 10 }, (_, i) => ({
      lessonId: `lesson-${i + 1}`,
      completed: true,
      bestAccuracy: 90,
      bestWpm: 30,
      stars: 2,
      updatedAt: i,
    }));
    expect(
      getEligibleAchievementIds(snapshot({ lessonProgress: lessons })),
    ).toContain('DEDICATED_LEARNER');
    expect(
      getEligibleAchievementIds(
        snapshot({ lessonProgress: lessons.slice(0, 9) }),
      ),
    ).not.toContain('DEDICATED_LEARNER');
  });

  it('does not return already unlocked badges', () => {
    expect(
      getEligibleAchievementIds(
        snapshot({
          lessonProgress: [
            {
              lessonId: 'lesson-1',
              completed: true,
              bestAccuracy: 90,
              bestWpm: 20,
              stars: 2,
              updatedAt: 1,
            },
          ],
          achievements: [{ achievementId: 'FIRST_STEP', unlockedAt: 10 }],
        }),
      ),
    ).not.toContain('FIRST_STEP');
  });

  it('returns no badges for an empty profile', () => {
    expect(getEligibleAchievementIds(snapshot())).toEqual([]);
  });
});
