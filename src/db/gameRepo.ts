import type { GameSession } from '../types/db';
import { db } from './index';

/**
 * Saves a completed game session.
 */
export async function saveGameSession(session: GameSession): Promise<string> {
  await db.gameSessions.add(session);

  return session.id;
}

/**
 * Returns the highest-scoring session for each game type.
 *
 * Results are sorted from highest score to lowest score.
 */
export async function getGameHighScores(): Promise<GameSession[]> {
  const sessions = await db.gameSessions.orderBy('score').reverse().toArray();

  const highScores = new Map<string, GameSession>();

  for (const session of sessions) {
    if (!highScores.has(session.gameType)) {
      highScores.set(session.gameType, session);
    }
  }

  return Array.from(highScores.values());
}
