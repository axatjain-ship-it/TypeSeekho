import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { PracticeSession } from '../types/db';
import { db } from './index';
import { getRecentPracticeSessions, savePracticeSession } from './practiceRepo';

describe('practiceRepo', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('saves practice sessions and returns the most recent first', async () => {
    const firstSession: PracticeSession = {
      id: 'practice-1',
      drillType: 'home-row',
      wpm: 35,
      accuracy: 90,
      durationMs: 60000,
      createdAt: 1000,
    };

    const secondSession: PracticeSession = {
      id: 'practice-2',
      drillType: 'top-row',
      wpm: 42,
      accuracy: 95,
      durationMs: 90000,
      createdAt: 2000,
    };

    expect(await savePracticeSession(firstSession)).toBe('practice-1');
    expect(await savePracticeSession(secondSession)).toBe('practice-2');

    const recentSessions = await getRecentPracticeSessions(1);

    expect(recentSessions).toHaveLength(1);
    expect(recentSessions[0]).toMatchObject({
      id: 'practice-2',
      drillType: 'top-row',
      wpm: 42,
    });

    expect(await getRecentPracticeSessions(10)).toHaveLength(2);
    expect(await getRecentPracticeSessions(0)).toEqual([]);
  });
});
