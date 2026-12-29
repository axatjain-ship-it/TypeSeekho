import type { Achievement } from '../types/db';
import { db } from './index';

/**
 * Unlocks an achievement.
 * Existing unlock records are preserved.
 */
export async function unlockAchievement(id: string): Promise<void> {
  await db.transaction('rw', db.achievements, async () => {
    const existing = await db.achievements.get(id);

    if (!existing) {
      const achievement: Achievement = {
        achievementId: id,
        unlockedAt: Date.now(),
      };

      await db.achievements.add(achievement);
    }
  });
}

/**
 * Returns all unlocked achievements.
 */
export async function getUnlockedAchievements(): Promise<Achievement[]> {
  return db.achievements.orderBy('unlockedAt').toArray();
}
