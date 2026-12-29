import type { LessonAttempt, LessonProgress } from '../types/db';
import { db } from './index';

const PASSING_ACCURACY = 85;
const FIRST_LESSON_NUMBER = 1;

/**
 * Supports IDs such as "1", "lesson-1", and "lesson-01".
 * Sequential lesson IDs must end with their lesson number.
 */
function getLessonNumber(lessonId: string): number | null {
  const match = lessonId.match(/(\d+)$/);

  if (!match) {
    return null;
  }

  const number = Number(match[1]);

  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

function getPreviousLessonId(lessonId: string): string | null {
  const number = getLessonNumber(lessonId);

  if (number === null || number <= FIRST_LESSON_NUMBER) {
    return null;
  }

  return lessonId.replace(/\d+$/, String(number - 1));
}

/**
 * Creates the initial progress record for lesson 1 when needed.
 * Lesson 1 is available to every new user.
 */
async function ensureFirstLessonExists(): Promise<void> {
  const firstLesson = await db.lessonProgress.get('lesson-1');

  if (!firstLesson) {
    await db.lessonProgress.put({
      lessonId: 'lesson-1',
      completed: false,
      bestAccuracy: 0,
      bestWpm: 0,
      stars: 0,
      updatedAt: Date.now(),
    });
  }
}

/**
 * Returns saved progress for a lesson.
 * Returns undefined when no progress record exists.
 */
export async function getLessonProgress(
  lessonId: string,
): Promise<LessonProgress | undefined> {
  await ensureFirstLessonExists();

  return db.lessonProgress.get(lessonId);
}

/**
 * Returns all saved lesson progress, ordered by lesson number.
 */
export async function getAllLessonsProgress(): Promise<LessonProgress[]> {
  await ensureFirstLessonExists();

  const progress = await db.lessonProgress.toArray();

  return progress.sort((a, b) => {
    const aNumber = getLessonNumber(a.lessonId) ?? Number.MAX_SAFE_INTEGER;
    const bNumber = getLessonNumber(b.lessonId) ?? Number.MAX_SAFE_INTEGER;

    return aNumber - bNumber;
  });
}

/**
 * Checks whether a lesson is unlocked.
 * Lesson 1 is always unlocked.
 * Every later lesson requires the previous lesson to be completed.
 */
export async function isLessonUnlocked(lessonId: string): Promise<boolean> {
  await ensureFirstLessonExists();

  const lessonNumber = getLessonNumber(lessonId);

  if (lessonNumber === FIRST_LESSON_NUMBER) {
    return true;
  }

  const previousLessonId = getPreviousLessonId(lessonId);

  if (!previousLessonId) {
    return false;
  }

  const previousProgress = await db.lessonProgress.get(previousLessonId);

  return previousProgress?.completed ?? false;
}

/**
 * Saves a lesson attempt and updates the lesson's best progress.
 *
 * A lesson is considered passed when the attempt accuracy is at least
 * 85%, matching the default passing requirement in the PRD.
 */

export async function saveLessonAttempt(
  attempt: LessonAttempt,
  newStars: number,
  newBestWpm: number,
  newBestAccuracy: number,
  passed: boolean = attempt.accuracy >= PASSING_ACCURACY,
): Promise<LessonProgress> {
  const isUnlocked = await isLessonUnlocked(attempt.lessonId);

  if (!isUnlocked) {
    throw new Error(`Lesson ${attempt.lessonId} is locked.`);
  }

  return db.transaction(
    'rw',
    db.lessonAttempts,
    db.lessonProgress,
    async () => {
      const existingProgress = await db.lessonProgress.get(attempt.lessonId);

      const updatedProgress: LessonProgress = {
        lessonId: attempt.lessonId,
        completed: (existingProgress?.completed ?? false) || passed,
        bestAccuracy: Math.max(
          existingProgress?.bestAccuracy ?? 0,
          newBestAccuracy,
          attempt.accuracy,
        ),
        bestWpm: Math.max(
          existingProgress?.bestWpm ?? 0,
          newBestWpm,
          attempt.wpm,
        ),
        stars: Math.max(existingProgress?.stars ?? 0, newStars),
        updatedAt: Date.now(),
      };

      await db.lessonAttempts.add(attempt);
      await db.lessonProgress.put(updatedProgress);

      return updatedProgress;
    },
  );
}
