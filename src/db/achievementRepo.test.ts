import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { getUnlockedAchievements, unlockAchievement } from './achievementRepo';
import { db } from './index';

describe('Achievement Repository', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('unlocks and retrieves an achievement', async () => {
    await unlockAchievement('first-lesson');

    const achievements = await getUnlockedAchievements();

    expect(achievements).toHaveLength(1);
    expect(achievements[0].achievementId).toBe('first-lesson');
    expect(achievements[0].unlockedAt).toEqual(expect.any(Number));
  });

  it('does not create duplicate records when unlocking twice', async () => {
    await unlockAchievement('first-lesson');

    const original = await db.achievements.get('first-lesson');

    await unlockAchievement('first-lesson');

    const achievements = await getUnlockedAchievements();

    expect(achievements).toHaveLength(1);
    expect(achievements[0].unlockedAt).toBe(original?.unlockedAt);
  });

  it('stores multiple unlocked achievements', async () => {
    await unlockAchievement('first-lesson');
    await unlockAchievement('speed-master');

    const achievements = await getUnlockedAchievements();

    expect(achievements).toHaveLength(2);
    expect(
      achievements.map((achievement) => achievement.achievementId),
    ).toEqual(['first-lesson', 'speed-master']);
  });

  it('returns an empty array when no achievements are unlocked', async () => {
    const achievements = await getUnlockedAchievements();

    expect(achievements).toEqual([]);
  });
});
