import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { GameSession } from '../types/db';
import { getGameHighScores, saveGameSession } from './gameRepo';
import { db } from './index';

describe('gameRepo', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('saves game sessions and returns the highest score per game', async () => {
    const sessions: GameSession[] = [
      {
        id: 'game-1',
        gameType: 'catch-the-letter',
        score: 100,
        accuracy: 90,
        durationMs: 60000,
        createdAt: 1000,
      },
      {
        id: 'game-2',
        gameType: 'catch-the-letter',
        score: 250,
        accuracy: 95,
        durationMs: 70000,
        createdAt: 2000,
      },
      {
        id: 'game-3',
        gameType: 'rocket-typing',
        score: 180,
        accuracy: 92,
        durationMs: 80000,
        createdAt: 3000,
      },
    ];

    for (const session of sessions) {
      await saveGameSession(session);
    }

    const highScores = await getGameHighScores();

    expect(highScores).toHaveLength(2);

    expect(highScores).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'game-2',
          gameType: 'catch-the-letter',
          score: 250,
        }),
        expect.objectContaining({
          id: 'game-3',
          gameType: 'rocket-typing',
          score: 180,
        }),
      ]),
    );

    expect(highScores[0].score).toBe(250);
    expect(highScores[1].score).toBe(180);
  });
});
