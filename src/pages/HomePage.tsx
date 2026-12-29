import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { HomeEmptyState } from '../components/home/HomeEmptyState';
import { DATA_RESET_EVENT } from '../components/settings/ClearDataDialog';
import { curriculum } from '../config/curriculum';
import { db } from '../db';
import type { WeakKeySummary } from '../services/progressService';
import { getProgressData } from '../services/progressService';

interface HomeDashboardData {
  completedLessonIds: Set<string>;
  bestWpm: number;
  testsTaken: number;
  weakKey: WeakKeySummary | null;
}

const QUICK_LINKS = [
  {
    title: 'Practice',
    description: 'Improve your accuracy with focused typing drills.',
    href: '/practice',
    action: 'Start practicing',
  },
  {
    title: 'Play',
    description: 'Build keyboard recognition through typing games.',
    href: '/play',
    action: 'Play games',
  },
  {
    title: 'Typing Test',
    description: 'Measure your typing speed and accuracy.',
    href: '/test',
    action: 'Take a test',
  },
];

function formatWpm(wpm: number): string {
  return wpm > 0 ? wpm.toFixed(1) : '—';
}

export function HomePage() {
  const [dashboard, setDashboard] = useState<HomeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [progress, lessonProgress] = await Promise.all([
          getProgressData(),
          db.lessonProgress.toArray(),
        ]);

        if (!active) return;

        const completedLessonIds = new Set(
          lessonProgress
            .filter((lesson) => lesson.completed)
            .map((lesson) => String(lesson.lessonId)),
        );

        const weakKey =
          progress.weakKeys.find((key) => key.totalAttempts > 0) ?? null;

        setDashboard({
          completedLessonIds,
          bestWpm: progress.summary.bestWpm,
          testsTaken: progress.summary.totalTestsTaken,
          weakKey,
        });

        setError(false);
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    function handleProgressReset() {
      setLoading(true);
      setError(false);
      void loadDashboard();
    }

    window.addEventListener(DATA_RESET_EVENT, handleProgressReset);

    void loadDashboard();

    return () => {
      active = false;
      window.removeEventListener(DATA_RESET_EVENT, handleProgressReset);
    };
  }, []);

  const completedCount = dashboard?.completedLessonIds.size ?? 0;

  const currentLesson =
    curriculum.find(
      (lesson) => !dashboard?.completedLessonIds.has(String(lesson.id)),
    ) ?? null;

  const allLessonsCompleted =
    !loading && dashboard !== null && currentLesson === null;

  const isNewUser = completedCount === 0;

  const learningPathStart = currentLesson
    ? curriculum.findIndex((lesson) => lesson.id === currentLesson.id)
    : curriculum.length - 1;

  const learningPath = curriculum.slice(
    Math.max(0, learningPathStart),
    Math.min(curriculum.length, Math.max(0, learningPathStart) + 3),
  );

  const primaryHref = currentLesson
    ? `/learn/${currentLesson.id}`
    : '/practice';

  const primaryLabel = allLessonsCompleted
    ? 'Continue Practicing'
    : isNewUser
      ? 'Start Learning'
      : 'Continue Lesson';

  return (
    <main className="w-full space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-panel border border-border bg-surface p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            YOUR LEARNING SPACE
          </p>

          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">
            Learn to type without looking down.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg">
            Build typing accuracy, develop muscle memory, and improve your speed
            with guided lessons and focused practice.
          </p>

          <div className="mt-8 rounded-panel border border-border bg-background p-5 sm:p-6">
            {loading ? (
              <p role="status" className="text-sm text-ink-soft">
                Loading your learning progress...
              </p>
            ) : error ? (
              <div>
                <h2 className="text-lg font-bold">
                  Your learning journey starts here
                </h2>

                <p className="mt-2 text-sm text-ink-soft">
                  We couldn't load your progress. You can still explore the
                  lessons and start learning.
                </p>

                <Link
                  to="/learn"
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                >
                  Explore Lessons
                </Link>
              </div>
            ) : (
              <>
                <p className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                  {allLessonsCompleted
                    ? 'Curriculum completed'
                    : isNewUser
                      ? 'Your first step'
                      : 'Pick up where you left off'}
                </p>

                <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                  {allLessonsCompleted
                    ? 'Amazing work! You completed all 10 lessons.'
                    : currentLesson?.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  {allLessonsCompleted
                    ? 'Keep improving with practice drills and timed typing tests.'
                    : currentLesson?.description}
                </p>

                <Link
                  to={primaryHref}
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                >
                  {primaryLabel} →
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section aria-labelledby="overview-heading">
        <div className="mb-5">
          <h2 id="overview-heading" className="text-xl font-bold">
            Your performance
          </h2>

          <p className="mt-1 text-sm text-ink-soft">
            A quick snapshot of your learning journey.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <article className="rounded-panel border border-border bg-surface p-5">
            <p className="text-sm text-ink-soft">Lessons completed</p>

            <p className="mt-2 text-3xl font-bold tabular-nums">
              {loading ? '—' : `${completedCount}/10`}
            </p>

            <p className="mt-1 text-xs text-ink-soft">
              Your curriculum progress
            </p>
          </article>

          <article className="rounded-panel border border-border bg-surface p-5">
            <p className="text-sm text-ink-soft">Best typing speed</p>

            <p className="mt-2 text-3xl font-bold tabular-nums">
              {loading ? '—' : formatWpm(dashboard?.bestWpm ?? 0)}

              {!loading && (dashboard?.bestWpm ?? 0) > 0 && (
                <span className="ml-1 text-sm font-medium text-ink-soft">
                  WPM
                </span>
              )}
            </p>

            <p className="mt-1 text-xs text-ink-soft">
              Your highest recorded speed
            </p>
          </article>

          <article className="rounded-panel border border-border bg-surface p-5">
            <p className="text-sm text-ink-soft">Tests taken</p>

            <p className="mt-2 text-3xl font-bold tabular-nums">
              {loading ? '—' : (dashboard?.testsTaken ?? 0)}
            </p>

            <p className="mt-1 text-xs text-ink-soft">Completed typing tests</p>
          </article>
        </div>

        <Link
          to="/progress"
          className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          View complete progress →
        </Link>

        {/* Empty state: first lesson */}
        {!loading && !error && dashboard && completedCount === 0 && (
          <div className="mt-6">
            <HomeEmptyState variant="lessons" />
          </div>
        )}

        {/* Empty state: first typing test */}
        {!loading && !error && dashboard && dashboard.testsTaken === 0 && (
          <div className="mt-4">
            <HomeEmptyState variant="tests" />
          </div>
        )}
      </section>

      {/* Weak-key recommendation */}
      <section
        aria-labelledby="weak-key-heading"
        className="rounded-panel border border-border bg-surface p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              PERSONALIZED PRACTICE
            </p>

            <h2 id="weak-key-heading" className="mt-2 text-xl font-bold">
              Strengthen your weak keys
            </h2>

            {loading ? (
              <p className="mt-2 text-sm text-ink-soft">
                Checking your keyboard accuracy...
              </p>
            ) : dashboard?.weakKey ? (
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
                Your key{' '}
                <strong className="text-ink">{dashboard.weakKey.key}</strong>{' '}
                has {dashboard.weakKey.accuracy.toFixed(1)}% accuracy across{' '}
                {dashboard.weakKey.totalAttempts} attempts. Give it some extra
                practice.
              </p>
            ) : (
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
                Complete a few lessons or practice drills to discover which keys
                need more attention. We'll recommend a focused practice session
                here.
              </p>
            )}
          </div>

          <Link
            to="/practice"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-primary px-5 py-3 font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            Practice now →
          </Link>
        </div>
      </section>

      {/* Learning path */}
      <section aria-labelledby="learning-path-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="learning-path-heading" className="text-xl font-bold">
              Your learning path
            </h2>

            <p className="mt-1 text-sm text-ink-soft">
              Follow the 10 lessons and build your touch-typing skills.
            </p>
          </div>

          <Link
            to="/learn"
            className="text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            View all lessons →
          </Link>
        </div>

        <div className="space-y-3">
          {learningPath.map((lesson) => {
            const completed =
              dashboard?.completedLessonIds.has(String(lesson.id)) ?? false;

            const isCurrent = currentLesson?.id === lesson.id;

            return (
              <article
                key={lesson.id}
                className="flex flex-col gap-3 rounded-panel border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-tint text-sm font-bold text-primary">
                    {completed ? '✓' : lesson.id}
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{lesson.title}</h3>

                      {completed && (
                        <span className="text-xs font-semibold text-success">
                          Completed
                        </span>
                      )}

                      {isCurrent && !completed && (
                        <span className="text-xs font-semibold text-primary">
                          Current lesson
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-ink-soft">
                      {lesson.description}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/learn/${lesson.id}`}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-control border border-border px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                >
                  {completed ? 'Review' : isCurrent ? 'Continue' : 'Start'}
                </Link>
              </article>
            );
          })}
        </div>

        {allLessonsCompleted && (
          <p className="mt-4 text-sm font-medium text-success">
            You've completed the entire curriculum. Keep practicing to improve!
          </p>
        )}
      </section>

      {/* Quick navigation */}
      <section aria-labelledby="quick-links-heading">
        <div className="mb-5">
          <h2 id="quick-links-heading" className="text-xl font-bold">
            Keep learning
          </h2>

          <p className="mt-1 text-sm text-ink-soft">
            Jump straight into another learning activity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {QUICK_LINKS.map((item) => (
            <article
              key={item.href}
              className="flex flex-col rounded-panel border border-border bg-surface p-5"
            >
              <h3 className="text-lg font-bold">{item.title}</h3>

              <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">
                {item.description}
              </p>

              <Link
                to={item.href}
                className="mt-5 inline-flex min-h-10 items-center font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
              >
                {item.action} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
