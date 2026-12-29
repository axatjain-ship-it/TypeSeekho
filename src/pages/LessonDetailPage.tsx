import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';

import {
  TypingExerciseCanvas,
  type TypingExerciseCompletion,
} from '../components/typing/TypingExerciseCanvas';
import { PhysicalKeyboardNotice } from '../components/ui/PhysicalKeyboardNotice';
import { curriculum } from '../config/curriculum';
import { recordKeyOutcomes } from '../db/keyStatsRepo';
import { isLessonUnlocked, saveLessonAttempt } from '../db/lessonRepo';
import { evaluateAndUnlockAchievements } from '../engine/achievements';
import { aggregateKeyOutcomes } from '../engine/keyOutcomeAccumulator';
import { evaluateLessonScore } from '../engine/thresholds';
import type { LessonAttempt } from '../types/db';

type AccessStatus = 'checking' | 'allowed' | 'redirect';

export function LessonDetailPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();

  const [accessStatus, setAccessStatus] = useState<AccessStatus>('checking');

  const [completionReady, setCompletionReady] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [stars, setStars] = useState<number | undefined>(undefined);
  const [isPassed, setIsPassed] = useState(false);

  const numericLessonId = Number(lessonId);

  const lesson = curriculum.find((item) => item.id === numericLessonId);

  const nextLesson = lesson
    ? curriculum.find((item) => item.id === lesson.id + 1)
    : undefined;

  useEffect(() => {
    let isActive = true;

    async function checkLessonAccess() {
      if (!lessonId || !/^\d+$/.test(lessonId) || !lesson) {
        setAccessStatus('redirect');
        return;
      }

      setAccessStatus('checking');

      try {
        const unlocked = await isLessonUnlocked(`lesson-${lessonId}`);

        if (isActive) {
          setAccessStatus(unlocked ? 'allowed' : 'redirect');
        }
      } catch {
        if (isActive) {
          setAccessStatus('redirect');
        }
      }
    }

    void checkLessonAccess();

    return () => {
      isActive = false;
    };
  }, [lessonId, lesson]);

  const handleCompletion = useCallback(
    async (result: TypingExerciseCompletion) => {
      if (!lesson || !lessonId) {
        return;
      }

      setCompletionReady(false);
      setCompletionError(null);

      const score = evaluateLessonScore(result.accuracy);

      const passed =
        lesson.passingCriteria.type === 'unscored'
          ? true
          : result.accuracy >= lesson.passingCriteria.minimumAccuracy;

      setStars(score.stars);

      const attempt: LessonAttempt = {
        id: `${lessonId}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        lessonId: `lesson-${lessonId}`,
        wpm: result.netWpm,
        accuracy: result.accuracy,
        errorCount: result.errorCount,
        durationMs: result.durationMs,
        createdAt: Date.now(),
      };

      try {
        // Save the lesson attempt and update lesson progress.
        await saveLessonAttempt(
          attempt,
          score.stars,
          result.netWpm,
          result.accuracy,
          passed,
        );

        setIsPassed(passed);

        // Save the user's key performance statistics.
        await recordKeyOutcomes(aggregateKeyOutcomes(result.keyOutcomes));

        // Evaluate and save newly unlocked achievements.
        await evaluateAndUnlockAchievements();
      } catch (error) {
        setCompletionError(
          error instanceof Error
            ? `Could not completely save your lesson results: ${error.message}`
            : 'Could not completely save your lesson results.',
        );
      } finally {
        setCompletionReady(true);
      }
    },
    [lesson, lessonId],
  );

  const handleContinue = useCallback(() => {
    if (isPassed && nextLesson) {
      navigate(`/learn/${nextLesson.id}`);
      return;
    }

    navigate('/learn');
  }, [isPassed, nextLesson, navigate]);

  if (accessStatus === 'checking') {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-12">
        <p role="status" className="text-sm text-slate-500">
          Checking lesson access...
        </p>
      </main>
    );
  }

  if (accessStatus === 'redirect' || !lesson) {
    return <Navigate to="/learn" replace />;
  }

  const lessonNumber = String(lesson.id).padStart(2, '0');
  const promptText = lesson.drillPrompts[0] ?? '';

  const continueLabel =
    isPassed && nextLesson ? 'Continue to Next Lesson' : 'Back to Lessons';

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8">
      <nav aria-label="Breadcrumb">
        <Link
          to="/learn"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to lessons
        </Link>
      </nav>

      <header className="space-y-4">
        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
          LESSON {lessonNumber}
        </p>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {lesson.title}
          </h1>

          <p className="mt-2 max-w-3xl text-slate-600">{lesson.description}</p>
        </div>
      </header>
      <PhysicalKeyboardNotice />

      <section
        aria-labelledby="lesson-instructions-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2
          id="lesson-instructions-heading"
          className="mb-4 text-xl font-bold text-slate-900"
        >
          Instructions
        </h2>

        <ol className="list-inside list-decimal space-y-3 text-sm leading-6 text-slate-700">
          {lesson.instructions.map((instruction, index) => (
            <li key={`${lesson.id}-instruction-${index}`}>{instruction}</li>
          ))}
        </ol>
      </section>

      <section aria-label="Typing exercise" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Practice drill</h2>

          <p className="mt-1 text-sm text-slate-500">
            Type the displayed text using the correct finger positions.
          </p>
        </div>

        {promptText ? (
          <TypingExerciseCanvas
            key={lesson.id}
            promptText={promptText}
            showVirtualKeyboard
            onComplete={handleCompletion}
            completionReady={completionReady}
            completionError={completionError}
            {...(stars !== undefined ? { stars } : {})}
            onContinue={handleContinue}
            continueLabel={continueLabel}
          />
        ) : (
          <p role="alert" className="text-sm text-red-600">
            No typing drill is available for this lesson yet.
          </p>
        )}
      </section>
    </main>
  );
}

export default LessonDetailPage;
