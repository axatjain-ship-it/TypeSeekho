import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { AchievementGallery } from '../components/progress/AchievementGallery';
import { WeakKeyMatrix } from '../components/progress/WeakKeyMatrix';
import { db } from '../db';
import { getAllTypingTests } from '../db/testRepo';
import { getProgressData } from '../services/progressService';
import type { Achievement, LessonProgress, TypingTest } from '../types/db';

const ProgressChart = lazy(() =>
  import('../components/progress/ProgressChart').then((module) => ({
    default: module.ProgressChart,
  })),
);

interface ProgressPageData {
  tests: TypingTest[];
  lessonProgress: LessonProgress[];
  achievements: Achievement[];
  bestWpm: number;
  averageAccuracy: number;
  completedLessons: number;
  totalLessons: number;
  totalSessions: number;
  timeline: Awaited<ReturnType<typeof getProgressData>>['timeline'];
  weakKeys: Awaited<ReturnType<typeof getProgressData>>['weakKeys'];
}

const TOTAL_LESSONS = 10;

function formatAccuracy(value: number): string {
  return `${value.toFixed(1)}%`;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return remainingSeconds > 0
    ? `${minutes}m ${remainingSeconds}s`
    : `${minutes}m`;
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm font-medium text-ink-soft">{label}</p>

      <p className="mt-3 text-3xl font-bold tracking-tight text-ink">{value}</p>

      <p className="mt-2 text-xs text-ink-soft">{description}</p>
    </article>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-ink-soft">{description}</p>
    </div>
  );
}

function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
}: {
  title: string;
  description: string;
  actionLabel: string;
  actionTo: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-surface-tint/40 px-5 py-8 text-center">
      <h3 className="font-semibold text-ink">{title}</h3>

      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-soft">
        {description}
      </p>

      <Link
        to={actionTo}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        {actionLabel}
      </Link>
    </div>
  );
}

export function ProgressPage() {
  const [pageData, setPageData] = useState<ProgressPageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      try {
        setIsLoading(true);
        setError(null);

        const [
          progress,
          tests,
          lessonProgress,
          lessonAttempts,
          practiceSessions,
          gameSessions,
          achievements,
        ] = await Promise.all([
          getProgressData(),
          getAllTypingTests(),
          db.lessonProgress.toArray(),
          db.lessonAttempts.toArray(),
          db.practiceSessions.toArray(),
          db.gameSessions.toArray(),
          db.achievements.toArray(),
        ]);

        if (!isMounted) {
          return;
        }

        const accuracyValues = [
          ...lessonAttempts.map((item) => item.accuracy),
          ...practiceSessions.map((item) => item.accuracy),
          ...tests.map((item) => item.accuracy),
          ...gameSessions.map((item) => item.accuracy),
        ].filter(
          (value) => Number.isFinite(value) && value >= 0 && value <= 100,
        );

        const averageAccuracy =
          accuracyValues.length > 0
            ? accuracyValues.reduce((total, value) => total + value, 0) /
              accuracyValues.length
            : 0;

        const bestWpm = Math.max(
          0,
          ...lessonProgress.map((item) => item.bestWpm),
          ...lessonAttempts.map((item) => item.wpm),
          ...practiceSessions.map((item) => item.wpm),
          ...tests.map((item) => item.netWpm),
        );

        const completedLessons = lessonProgress.filter(
          (item) => item.completed,
        ).length;

        setPageData({
          tests,
          lessonProgress,
          achievements,
          bestWpm,
          averageAccuracy,
          completedLessons,
          totalLessons: TOTAL_LESSONS,
          totalSessions:
            lessonAttempts.length +
            practiceSessions.length +
            gameSessions.length +
            tests.length,
          timeline: progress.timeline,
          weakKeys: progress.weakKeys,
        });
      } catch (err) {
        if (!isMounted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your progress. Please try again.',
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadProgress();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <main className="w-full" aria-busy="true">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            TypeSeekho
          </p>

          <h1 className="mt-2 text-3xl font-bold text-ink">Your Progress</h1>

          <p className="mt-2 text-ink-soft">
            Loading your learning analytics...
          </p>
        </div>

        <div
          role="status"
          className="flex min-h-48 items-center justify-center rounded-2xl border border-border bg-surface text-sm text-ink-soft"
        >
          Loading progress data...
        </div>
      </main>
    );
  }

  if (error || !pageData) {
    return (
      <main className="w-full">
        <h1 className="text-3xl font-bold text-ink">Your Progress</h1>

        <div
          role="alert"
          className="mt-6 rounded-xl border border-error/30 bg-error/5 p-5"
        >
          <p className="font-semibold text-error">
            Unable to load your progress
          </p>

          <p className="mt-2 text-sm text-ink-soft">
            {error ?? 'Something went wrong while reading your saved data.'}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 min-h-11 rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const hasTests = pageData.tests.length > 0;
  const hasTimeline = pageData.timeline.length > 0;
  const hasWeakKeyData = pageData.weakKeys.length > 0;
  const hasLessons = pageData.completedLessons > 0;
  const hasAnyActivity = pageData.totalSessions > 0;

  return (
    <main className="flex w-full flex-col gap-8">
      {/* Page header */}
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          YOUR LEARNING JOURNEY
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Your Progress
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-ink-soft">
          Track your typing speed, accuracy, learning activity, and
          achievements. Every practice session brings you closer to your goals.
        </p>
      </header>

      {/* Summary statistics */}
      <section aria-labelledby="progress-summary-heading">
        <SectionHeading
          title="Performance overview"
          description="A snapshot of your typing performance and learning activity."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Best typing speed"
            value={hasAnyActivity ? `${pageData.bestWpm.toFixed(1)} WPM` : '—'}
            description="Your highest recorded net typing speed"
          />

          <SummaryCard
            label="Average accuracy"
            value={
              hasAnyActivity ? formatAccuracy(pageData.averageAccuracy) : '—'
            }
            description="Average across recorded learning activities"
          />

          <SummaryCard
            label="Tests completed"
            value={String(pageData.tests.length)}
            description="Completed and saved typing tests"
          />

          <SummaryCard
            label="Lessons completed"
            value={`${pageData.completedLessons}/${pageData.totalLessons}`}
            description="Completed lessons in your curriculum"
          />
        </div>
      </section>

      {/* Typing trends */}
      <section aria-labelledby="progress-trends-heading">
        <SectionHeading
          title="Speed and accuracy trends"
          description="See how your typing performance changes over time."
        />

        {hasTimeline ? (
          <Suspense
            fallback={
              <div
                role="status"
                aria-label="Loading progress chart"
                className="flex min-h-72 items-center justify-center rounded-2xl border border-border bg-surface text-sm text-ink-soft"
              >
                Loading progress chart...
              </div>
            }
          >
            <ProgressChart data={pageData.timeline} />
          </Suspense>
        ) : (
          <EmptyState
            title="Your progress chart is waiting"
            description="Complete a typing lesson, practice drill, or typing test to generate your first performance trend."
            actionLabel="Start practising"
            actionTo="/practice"
          />
        )}
      </section>

      {/* Lesson progress */}
      <section aria-labelledby="lesson-progress-heading">
        <SectionHeading
          title="Lesson completion"
          description="Your progress through the 10-lesson typing curriculum."
        />

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink-soft">
                Lessons completed
              </p>

              <p className="mt-1 text-2xl font-bold text-ink">
                {pageData.completedLessons} of {pageData.totalLessons}
              </p>
            </div>

            <p className="text-lg font-semibold text-primary">
              {Math.round(
                (pageData.completedLessons / pageData.totalLessons) * 100,
              )}
              %
            </p>
          </div>

          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-surface-tint"
            role="progressbar"
            aria-label="Lesson completion"
            aria-valuemin={0}
            aria-valuemax={pageData.totalLessons}
            aria-valuenow={pageData.completedLessons}
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{
                width: `${(pageData.completedLessons / pageData.totalLessons) * 100}%`,
              }}
            />
          </div>

          {!hasLessons && (
            <p className="mt-4 text-sm text-ink-soft">
              Your learning journey starts with Lesson 1. Complete lessons to
              build your typing foundation.
            </p>
          )}

          <Link
            to="/learn"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control border border-border px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {hasLessons ? 'Continue learning' : 'Explore lessons'}
          </Link>
        </div>
      </section>

      {/* Weak key analysis */}
      <section aria-labelledby="weak-key-heading">
        <SectionHeading
          title="Keyboard accuracy"
          description="Find the keys that need more practice and inspect their accuracy."
        />

        {hasWeakKeyData ? (
          <WeakKeyMatrix data={pageData.weakKeys} />
        ) : (
          <EmptyState
            title="No keyboard statistics yet"
            description="Complete typing activities to collect per-key statistics. TypeSeekho will use them to identify which keys need more attention."
            actionLabel="Start a practice drill"
            actionTo="/practice"
          />
        )}
      </section>

      {/* Typing test history */}
      <section aria-labelledby="test-history-heading">
        <SectionHeading
          title="Typing test history"
          description="Review your recent typing tests and compare your results."
        />

        {hasTests ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-surface-tint text-ink-soft">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Date
                    </th>

                    <th scope="col" className="px-5 py-3 font-semibold">
                      Duration
                    </th>

                    <th scope="col" className="px-5 py-3 font-semibold">
                      Net WPM
                    </th>

                    <th scope="col" className="px-5 py-3 font-semibold">
                      Accuracy
                    </th>

                    <th scope="col" className="px-5 py-3 font-semibold">
                      Errors
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {pageData.tests.map((test) => (
                    <tr key={test.id} className="hover:bg-surface-tint/40">
                      <td className="whitespace-nowrap px-5 py-4 text-ink">
                        {formatDate(test.createdAt)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-ink-soft">
                        {formatDuration(test.durationSeconds)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold tabular-nums text-ink">
                        {test.netWpm.toFixed(1)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 tabular-nums text-ink">
                        {formatAccuracy(test.accuracy)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 tabular-nums text-ink-soft">
                        {test.errorCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="border-t border-border px-5 py-3 text-xs text-ink-soft">
              Showing your {pageData.tests.length} saved typing test
              {pageData.tests.length === 1 ? '' : 's'}, newest first.
            </p>
          </div>
        ) : (
          <EmptyState
            title="No typing tests completed"
            description="Take your first timed typing test to measure your speed, accuracy, and mistakes."
            actionLabel="Take a typing test"
            actionTo="/test"
          />
        )}
      </section>

      {/* Achievements */}
      <section aria-labelledby="achievements-heading">
        <SectionHeading
          title="Your achievements"
          description="Celebrate the milestones you have unlocked and see what you can achieve next."
        />

        <AchievementGallery data={pageData.achievements} />
      </section>

      {/* General empty-state guidance */}
      {!hasAnyActivity && (
        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <h2 className="font-semibold text-ink">
            Your typing journey starts here
          </h2>

          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Your progress dashboard will fill up as you learn and practise.
            Start with a guided lesson, try a practice drill, and take a typing
            test to see your first performance results.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/learn"
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Start learning
            </Link>

            <Link
              to="/test"
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-primary"
            >
              Take a typing test
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
