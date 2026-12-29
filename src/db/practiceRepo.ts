import type { PracticeSession } from '../types/db';
import { db } from './index';

/**
 * Saves a completed practice session.
 */
export async function savePracticeSession(
  session: PracticeSession,
): Promise<string> {
  await db.practiceSessions.add(session);

  return session.id;
}

/**
 * Returns the most recent practice sessions first.
 */
export async function getRecentPracticeSessions(
  limit: number,
): Promise<PracticeSession[]> {
  const safeLimit = Math.max(0, Math.floor(limit));

  if (safeLimit === 0) {
    return [];
  }

  return db.practiceSessions
    .orderBy('createdAt')
    .reverse()
    .limit(safeLimit)
    .toArray();
}
