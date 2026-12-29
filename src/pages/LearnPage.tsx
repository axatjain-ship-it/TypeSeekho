import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { PhysicalKeyboardNotice } from '../components/ui/PhysicalKeyboardNotice';
import { curriculum } from '../config/curriculum';
import { getAllLessonsProgress } from '../db/lessonRepo';
import type { LessonProgress } from '../types/db';

type LessonStatus = 'completed' | 'current' | 'locked';

const LESSON_DURATIONS: Record<number, string> = {
  1: '3 min',
  2: '5 min',
  3: '7 min',
  4: '7 min',
  5: '8 min',
  6: '8 min',
  7: '10 min',
  8: '8 min',
  9: '10 min',
  10: '12 min',
};

function getLessonStatus(
  lessonId: number,
  completedLessons: Set<string>,
  currentLessonId: number | undefined,
): LessonStatus {
  const progressId = `lesson-${lessonId}`;

  if (completedLessons.has(progressId)) {
    return 'completed';
  }

  if (lessonId === currentLessonId) {
    return 'current';
  }

  return 'locked';
}

function getCurrentLessonId(progress: LessonProgress[]): number | undefined {
  const completedLessons = new Set(
    progress.filter((item) => item.completed).map((item) => item.lessonId),
  );

  return curriculum.find((lesson) => {
    if (completedLessons.has(`lesson-${lesson.id}`)) {
      return false;
    }

    return lesson.id === 1 || completedLessons.has(`lesson-${lesson.id - 1}`);
  })?.id;
}

function StarDisplay({ stars }: { stars: number }) {
  const safeStars = Math.max(0, Math.min(3, Math.floor(stars)));

  return (
    <span
      className="inline-flex items-center gap-1 text-sm font-medium text-amber-500"
      aria-label={`${safeStars} out of 3 stars`}
    >
      <span aria-hidden="true">
        {'★'.repeat(safeStars)}
        {'☆'.repeat(3 - safeStars)}
      </span>
      <span className="text-xs text-slate-600">{safeStars}/3</span>
    </span>
  );
}

function LessonCard({
  lesson,
  status,
  stars,
}: {
  lesson: (typeof curriculum)[number];
  status: LessonStatus;
  stars: number;
}) {
  const isLocked = status === 'locked';

  const cardContent = (
    <div
      className={`flex h-full flex-col rounded-2xl border p-5 transition-all ${
        status === 'completed'
          ? 'border-emerald-200 bg-emerald-50/50'
          : status === 'current'
            ? 'border-blue-300 bg-blue-50/50 shadow-sm'
            : 'border-slate-200 bg-slate-50'
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-600">
          LESSON {String(lesson.id).padStart(2, '0')}
        </span>

        {status === 'completed' && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold tracking-wide text-emerald-700">
            COMPLETED
          </span>
        )}

        {status === 'current' && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold tracking-wide text-blue-700">
            CURRENT
          </span>
        )}

        {isLocked && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-1 text-xs font-bold tracking-wide text-slate-700">
            <span aria-hidden="true">🔒</span>
            LOCKED
          </span>
        )}
      </div>

      <h2 className="mb-2 text-lg font-bold text-slate-900">{lesson.title}</h2>

      <p className="mb-4 flex-1 text-sm leading-6 text-slate-600">
        {lesson.description}
      </p>

      <div className="mb-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          Keys covered
        </p>

        <div className="flex flex-wrap gap-1.5">
          {lesson.targetKeys.slice(0, 8).map((key) => (
            <span
              key={key}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs font-medium text-slate-700"
            >
              {key === ' ' ? 'Space' : key}
            </span>
          ))}

          {lesson.targetKeys.length > 8 && (
            <span className="rounded-md bg-slate-200 px-2 py-1 text-xs font-medium text-slate-700">
              +{lesson.targetKeys.length - 8}
            </span>
          )}
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between border-t border-slate-200/80 pt-3">
        <span className="text-sm text-slate-600">
          <span aria-hidden="true">◷</span>{' '}
          {LESSON_DURATIONS[lesson.id] ?? '10 min'}
        </span>

        {status === 'completed' && <StarDisplay stars={stars} />}
      </div>

      <span
        className={`inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold ${
          status === 'current'
            ? 'bg-blue-600 text-white'
            : status === 'completed'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-200 text-slate-700'
        }`}
      >
        {status === 'current'
          ? 'Start Lesson →'
          : status === 'completed'
            ? 'Practice Again →'
            : 'Complete previous lesson'}
      </span>
    </div>
  );

  if (isLocked) {
    return (
      <div
        role="group"
        aria-label={`${lesson.title}, locked`}
        aria-disabled="true"
        className="h-full cursor-not-allowed"
      >
        {cardContent}
      </div>
    );
  }

  return (
    <Link
      to={`/learn/${lesson.id}`}
      aria-label={`${status === 'completed' ? 'Practice' : 'Start'} ${lesson.title}`}
      className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
    >
      {cardContent}
    </Link>
  );
}

export function LearnPage() {
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadProgress() {
      try {
        const savedProgress = await getAllLessonsProgress();

        if (isActive) {
          setProgress(savedProgress);
          setError(null);
        }
      } catch {
        if (isActive) {
          setError('Unable to load your lesson progress. Please try again.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProgress();

    return () => {
      isActive = false;
    };
  }, []);

  const completedLessons = new Set(
    progress.filter((item) => item.completed).map((item) => item.lessonId),
  );

  const currentLessonId = getCurrentLessonId(progress);

  const completedCount = completedLessons.size;
  const progressPercentage = Math.round(
    (completedCount / curriculum.length) * 100,
  );

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <p role="status" className="text-sm text-slate-600">
          Loading your lessons...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
          Learn to touch type
        </p>

        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          Your typing journey
        </h1>

        <p className="max-w-2xl text-slate-600">
          Follow these 10 progressive lessons to build accuracy, develop muscle
          memory, and become a confident touch typist.
        </p>
      </header>
      <PhysicalKeyboardNotice />

      <section
        aria-label="Overall course progress"
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-900">Course progress</p>
            <p className="text-sm text-slate-600">
              {completedCount} of {curriculum.length} lessons completed
            </p>
          </div>

          <span className="text-xl font-bold tabular-nums text-blue-600">
            {progressPercentage}%
          </span>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={curriculum.length}
          aria-label="Lessons completed"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </section>

      <section aria-label="Typing lessons">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Course curriculum
          </h2>
          <span className="text-sm text-slate-600">10 lessons</span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {curriculum.map((lesson) => {
            const status = getLessonStatus(
              lesson.id,
              completedLessons,
              currentLessonId,
            );

            const lessonProgress = progress.find(
              (item) => item.lessonId === `lesson-${lesson.id}`,
            );

            return (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                status={status}
                stars={lessonProgress?.stars ?? 0}
              />
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default LearnPage;
