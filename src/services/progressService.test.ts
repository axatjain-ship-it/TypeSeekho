import { describe, expect, it } from 'vitest';

import { aggregateProgress, type ProgressSnapshot } from './progressService';

function createEmptySnapshot(): ProgressSnapshot {
  return {
    lessonProgress: [],
    lessonAttempts: [],
    typingTests: [],
    practiceSessions: [],
    gameSessions: [],
    keyStats: [],
  };
}

describe('aggregateProgress', () => {
  it('returns zero values and empty-state flags when no history exists', () => {
    const result = aggregateProgress(createEmptySnapshot());

    expect(result.summary).toEqual({
      totalLessonsCompleted: 0,
      totalTestsTaken: 0,
      bestWpm: 0,
      averageAccuracy: 0,
    });

    expect(result.timeline).toEqual([]);
    expect(result.weakKeys).toEqual([]);

    expect(result.emptyState).toEqual({
      hasSessions: false,
      hasTests: false,
      hasLessonHistory: false,
      hasKeyStats: false,
      isEmpty: true,
    });
  });

  it('calculates overall summary statistics from lesson and test history', () => {
    const snapshot = createEmptySnapshot();

    snapshot.lessonProgress = [
      {
        lessonId: 'lesson-1',
        completed: true,
        bestAccuracy: 95,
        bestWpm: 35,
        stars: 3,
        updatedAt: 1000,
      },
      {
        lessonId: 'lesson-2',
        completed: true,
        bestAccuracy: 90,
        bestWpm: 40,
        stars: 2,
        updatedAt: 2000,
      },
      {
        lessonId: 'lesson-3',
        completed: false,
        bestAccuracy: 70,
        bestWpm: 20,
        stars: 1,
        updatedAt: 3000,
      },
    ];

    snapshot.lessonAttempts = [
      {
        id: 'attempt-1',
        lessonId: 'lesson-1',
        wpm: 32,
        accuracy: 90,
        errorCount: 5,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 1),
      },
    ];

    snapshot.typingTests = [
      {
        id: 'test-1',
        durationSeconds: 60,
        wpm: 50,
        netWpm: 45,
        accuracy: 96,
        errorCount: 3,
        createdAt: Date.UTC(2026, 0, 2),
      },
      {
        id: 'test-2',
        durationSeconds: 60,
        wpm: 60,
        netWpm: 55,
        accuracy: 98,
        errorCount: 1,
        createdAt: Date.UTC(2026, 0, 3),
      },
    ];

    const result = aggregateProgress(snapshot);

    expect(result.summary).toEqual({
      totalLessonsCompleted: 2,
      totalTestsTaken: 2,
      bestWpm: 55,
      averageAccuracy: 94.67,
    });

    expect(result.emptyState.hasSessions).toBe(true);
    expect(result.emptyState.hasTests).toBe(true);
    expect(result.emptyState.hasLessonHistory).toBe(true);
    expect(result.emptyState.isEmpty).toBe(false);
  });

  it('builds a chronological timeline from lesson, practice, and test history', () => {
    const snapshot = createEmptySnapshot();

    snapshot.lessonAttempts = [
      {
        id: 'attempt-1',
        lessonId: 'lesson-1',
        wpm: 30,
        accuracy: 90,
        errorCount: 4,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 2),
      },
    ];

    snapshot.practiceSessions = [
      {
        id: 'practice-1',
        drillType: 'home-row',
        wpm: 35,
        accuracy: 92,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 3),
      },
    ];

    snapshot.typingTests = [
      {
        id: 'test-1',
        durationSeconds: 60,
        wpm: 45,
        netWpm: 42,
        accuracy: 95,
        errorCount: 2,
        createdAt: Date.UTC(2026, 0, 1),
      },
    ];

    snapshot.gameSessions = [
      {
        id: 'game-1',
        gameType: 'catch-the-letter',
        score: 100,
        accuracy: 88,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 4),
      },
    ];

    const result = aggregateProgress(snapshot);

    expect(result.timeline).toEqual([
      {
        date: '2026-01-01',
        wpm: 42,
        accuracy: 95,
      },
      {
        date: '2026-01-02',
        wpm: 30,
        accuracy: 90,
      },
      {
        date: '2026-01-03',
        wpm: 35,
        accuracy: 92,
      },
    ]);

    // Games have no WPM field, so they are excluded from the WPM timeline.
    expect(result.timeline).toHaveLength(3);
  });

  it('calculates accuracy percentages for all recorded keys', () => {
    const snapshot = createEmptySnapshot();

    snapshot.keyStats = [
      {
        key: 'a',
        correctCount: 90,
        incorrectCount: 10,
        updatedAt: 1000,
      },
      {
        key: 's',
        correctCount: 70,
        incorrectCount: 30,
        updatedAt: 2000,
      },
      {
        key: 'd',
        correctCount: 100,
        incorrectCount: 0,
        updatedAt: 3000,
      },
    ];

    const result = aggregateProgress(snapshot);

    expect(result.weakKeys).toEqual([
      {
        key: 's',
        correctCount: 70,
        incorrectCount: 30,
        totalAttempts: 100,
        accuracy: 70,
      },
      {
        key: 'a',
        correctCount: 90,
        incorrectCount: 10,
        totalAttempts: 100,
        accuracy: 90,
      },
      {
        key: 'd',
        correctCount: 100,
        incorrectCount: 0,
        totalAttempts: 100,
        accuracy: 100,
      },
    ]);

    expect(result.emptyState.hasKeyStats).toBe(true);
  });

  it('handles keys with no recorded attempts safely', () => {
    const snapshot = createEmptySnapshot();

    snapshot.keyStats = [
      {
        key: 'x',
        correctCount: 0,
        incorrectCount: 0,
        updatedAt: 1000,
      },
    ];

    const result = aggregateProgress(snapshot);

    expect(result.weakKeys[0]).toEqual({
      key: 'x',
      correctCount: 0,
      incorrectCount: 0,
      totalAttempts: 0,
      accuracy: 0,
    });
  });

  it('calculates average accuracy across all activity sessions', () => {
    const snapshot = createEmptySnapshot();

    snapshot.lessonAttempts = [
      {
        id: 'attempt-1',
        lessonId: 'lesson-1',
        wpm: 30,
        accuracy: 80,
        errorCount: 10,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 1),
      },
    ];

    snapshot.practiceSessions = [
      {
        id: 'practice-1',
        drillType: 'home-row',
        wpm: 35,
        accuracy: 90,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 2),
      },
    ];

    snapshot.typingTests = [
      {
        id: 'test-1',
        durationSeconds: 60,
        wpm: 45,
        netWpm: 42,
        accuracy: 100,
        errorCount: 0,
        createdAt: Date.UTC(2026, 0, 3),
      },
    ];

    snapshot.gameSessions = [
      {
        id: 'game-1',
        gameType: 'rocket-typing',
        score: 100,
        accuracy: 70,
        durationMs: 60000,
        createdAt: Date.UTC(2026, 0, 4),
      },
    ];

    const result = aggregateProgress(snapshot);

    expect(result.summary.averageAccuracy).toBe(85);
  });

  it('returns empty timeline when only lesson progress summaries exist', () => {
    const snapshot = createEmptySnapshot();

    snapshot.lessonProgress = [
      {
        lessonId: 'lesson-1',
        completed: true,
        bestAccuracy: 95,
        bestWpm: 40,
        stars: 3,
        updatedAt: 1000,
      },
    ];

    const result = aggregateProgress(snapshot);

    expect(result.summary.totalLessonsCompleted).toBe(1);
    expect(result.timeline).toEqual([]);
    expect(result.emptyState.hasSessions).toBe(false);
    expect(result.emptyState.isEmpty).toBe(true);
  });
});
