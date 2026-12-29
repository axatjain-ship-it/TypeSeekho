import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { recordKeyOutcomes } from '../../db/keyStatsRepo';
import { getTypingTestBest, saveTypingTest } from '../../db/testRepo';
import { evaluateAndUnlockAchievements } from '../../engine/achievements';
import type { TypingTestCompletion } from './TypingTestRunner';

export interface TypingTestResultProps {
  result: TypingTestCompletion;
  durationSeconds: number;
  onTryAgain?: () => void;
  onPracticeWeakKeys?: () => void;
  onViewProgress?: () => void;
}

function formatDuration(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}m ${seconds}s`;
}

export function TypingTestResult({
  result,
  durationSeconds,
  onTryAgain,
  onPracticeWeakKeys,
  onViewProgress,
}: TypingTestResultProps) {
  const navigate = useNavigate();

  const saveStarted = useRef(false);

  const [isSaving, setIsSaving] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isNewPersonalBest, setIsNewPersonalBest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const keyStatistics = useMemo(() => {
    const entries = Object.entries(result.keyOutcomes);

    return entries.reduce(
      (totals, [, outcome]) => ({
        totalKeystrokes:
          totals.totalKeystrokes + outcome.correct + outcome.incorrect,
        correctCharacters: totals.correctCharacters + outcome.correct,
        incorrectKeystrokes: totals.incorrectKeystrokes + outcome.incorrect,
      }),
      {
        totalKeystrokes: 0,
        correctCharacters: 0,
        incorrectKeystrokes: 0,
      },
    );
  }, [result.keyOutcomes]);

  useEffect(() => {
    if (saveStarted.current) {
      return;
    }

    saveStarted.current = true;

    async function persistResult() {
      setIsSaving(true);
      setSaveError(null);

      let newPersonalBest = false;

      // Check existing records before saving this test.
      try {
        const previousBest = await getTypingTestBest();

        const beatsWpmRecord =
          previousBest.bestWpm === null ||
          result.netWpm > previousBest.bestWpm.netWpm;

        const beatsAccuracyRecord =
          previousBest.bestAccuracy === null ||
          result.accuracy > previousBest.bestAccuracy.accuracy;

        newPersonalBest = beatsWpmRecord || beatsAccuracyRecord;
      } catch {
        // A personal-best lookup failure should not prevent saving the test.
      }

      const testId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `test-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      try {
        // Save only performance metrics, never the passage or typed text.
        await saveTypingTest({
          id: testId,
          durationSeconds,
          wpm: result.grossWpm,
          netWpm: result.netWpm,
          accuracy: result.accuracy,
          errorCount: result.errorCount,
          createdAt: Date.now(),
        });

        setIsSaved(true);
        setIsNewPersonalBest(newPersonalBest);
      } catch {
        setSaveError(
          'Your test results could not be saved. Your results are still visible below.',
        );
        setIsSaving(false);
        return;
      }

      // Add this test's key-level outcomes to cumulative key statistics.
      try {
        const outcomes = Object.entries(result.keyOutcomes).map(
          ([key, outcome]) => ({
            key,
            correct: outcome.correct,
            incorrect: outcome.incorrect,
          }),
        );

        await recordKeyOutcomes(outcomes);
      } catch {
        setSaveError(
          'Your test was saved, but key statistics could not be updated.',
        );
      }

      // Evaluate achievements after the test has been saved.
      try {
        await evaluateAndUnlockAchievements();
      } catch {
        setSaveError((current) =>
          current
            ? `${current} Achievements could not be updated.`
            : 'Your test was saved, but achievements could not be updated.',
        );
      }

      setIsSaving(false);
    }

    void persistResult();
  }, [durationSeconds, result]);

  function handleTryAgain() {
    if (onTryAgain) {
      onTryAgain();
      return;
    }

    navigate('/test');
  }

  function handlePracticeWeakKeys() {
    if (onPracticeWeakKeys) {
      onPracticeWeakKeys();
      return;
    }

    navigate('/practice');
  }

  function handleViewProgress() {
    if (onViewProgress) {
      onViewProgress();
      return;
    }

    navigate('/progress');
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <header className="mb-8 text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
          Typing test completed
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Your Results
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here is a breakdown of your typing performance.
        </p>
      </header>

      {isNewPersonalBest && isSaved && (
        <section
          aria-label="New personal best"
          className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center"
        >
          <p className="text-2xl font-extrabold text-amber-700">
            🎉 New Personal Best!
          </p>

          <p className="mt-1 text-sm text-amber-800">
            You have set a new personal record. Keep it up!
          </p>
        </section>
      )}

      {/* Main performance metrics */}
      <section
        aria-label="Typing performance"
        className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Gross WPM</p>

          <p className="mt-2 text-4xl font-bold tabular-nums text-slate-900">
            {result.grossWpm}
          </p>

          <p className="mt-1 text-xs text-slate-400">Total typing speed</p>
        </article>

        <article className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
          <p className="text-sm font-medium text-blue-700">Net WPM</p>

          <p className="mt-2 text-4xl font-bold tabular-nums text-blue-800">
            {result.netWpm}
          </p>

          <p className="mt-1 text-xs text-blue-600">Speed after errors</p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Accuracy</p>

          <p className="mt-2 text-4xl font-bold tabular-nums text-slate-900">
            {result.accuracy}%
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Correct characters percentage
          </p>
        </article>
      </section>

      {/* Detailed statistics */}
      <section
        aria-labelledby="detailed-results-heading"
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="mb-5">
          <h2
            id="detailed-results-heading"
            className="text-lg font-bold text-slate-900"
          >
            Test Breakdown
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Detailed statistics from your {durationSeconds}-minute test.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Total Keystrokes
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
              {keyStatistics.totalKeystrokes}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              Correct Characters
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-green-600">
              {keyStatistics.correctCharacters}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Error Count</p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-red-600">
              {result.errorCount}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Test Duration</p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
              {formatDuration(result.durationMs)}
            </p>
          </div>
        </div>
      </section>

      {/* Save status */}
      <div className="mb-6" aria-live="polite">
        {isSaving && (
          <p role="status" className="text-center text-sm text-slate-500">
            Saving your test results...
          </p>
        )}

        {!isSaving && isSaved && !saveError && (
          <p role="status" className="text-center text-sm text-green-700">
            Your test, key statistics, and achievements have been updated
            successfully.
          </p>
        )}

        {saveError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-center text-sm text-red-700"
          >
            {saveError}
          </p>
        )}
      </div>

      {/* Next actions */}
      <section aria-label="Next actions">
        <h2 className="mb-4 text-lg font-bold text-slate-900">What's Next?</h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleTryAgain}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Try Again
          </button>

          <button
            type="button"
            onClick={handlePracticeWeakKeys}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Practise Weak Keys
          </button>

          <button
            type="button"
            onClick={handleViewProgress}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            View Progress
          </button>
        </div>
      </section>
    </main>
  );
}

export default TypingTestResult;
