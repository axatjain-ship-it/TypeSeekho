
import { useCallback, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';

import {
  TypingExerciseCanvas,
  type TypingExerciseCompletion,
} from '../components/typing/TypingExerciseCanvas';
import { practiceDrills } from '../config/practiceDrills';
import { recordKeyOutcomes } from '../db/keyStatsRepo';
import { savePracticeSession } from '../db/practiceRepo';
import type { PracticeSession } from '../types/db';

interface PracticeRunnerLocationState {
  promptText?: string;
  title?: string;
  targetKeys?: readonly string[];
}

function createSessionId(drillId: string, createdAt: number): string {
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 11);

  return `${drillId}-${createdAt}-${uniqueId}`;
}

export function PracticeRunnerPage() {
  const { drillId } = useParams<{ drillId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const locationState =
    location.state as PracticeRunnerLocationState | null;

  const drill = practiceDrills.find((item) => item.id === drillId);
  const isPersonalizedDrill = drillId === 'personalized-weak-keys';

  const promptText = locationState?.promptText ?? drill?.prompts[0] ?? '';
  const title = locationState?.title ?? drill?.title ?? '';
  const targetKeys = locationState?.targetKeys ?? drill?.targetKeys ?? [];

  const [completionReady, setCompletionReady] = useState(false);
  const [completionSaved, setCompletionSaved] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [runId, setRunId] = useState(0);

  const handleCompletion = useCallback(
    async (result: TypingExerciseCompletion) => {
      setCompletionReady(false);
      setCompletionSaved(false);
      setCompletionError(null);

      const createdAt = Date.now();

      const session: PracticeSession = {
        id: createSessionId(drillId ?? 'unknown', createdAt),
        drillType: drillId ?? 'unknown',
        wpm: result.netWpm,
        accuracy: result.accuracy,
        durationMs: result.durationMs,
        createdAt,
      };

      try {
        // Save the completed practice session.
        await savePracticeSession(session);

        // Convert typing-engine outcomes into the database format.
        // Normalize key casing and merge duplicate keys.
        const outcomesByKey = new Map<
          string,
          { correct: number; incorrect: number }
        >();

        for (const [rawKey, outcome] of Object.entries(result.keyOutcomes)) {
          const key = rawKey.toLowerCase();
          const previous = outcomesByKey.get(key) ?? {
            correct: 0,
            incorrect: 0,
          };

          outcomesByKey.set(key, {
            correct: previous.correct + outcome.correct,
            incorrect: previous.incorrect + outcome.incorrect,
          });
        }

        await recordKeyOutcomes(
          Array.from(outcomesByKey.entries()).map(([key, outcome]) => ({
            key,
            correct: outcome.correct,
            incorrect: outcome.incorrect,
          })),
        );

        setCompletionSaved(true);
      } catch (error) {
        setCompletionError(
          error instanceof Error
            ? `Unable to save all practice results: ${error.message}`
            : 'Unable to save all practice results. Please try again.',
        );
      } finally {
        setCompletionReady(true);
      }
    },
    [drillId],
  );

  const handleRepeat = () => {
    setCompletionReady(false);
    setCompletionSaved(false);
    setCompletionError(null);
    setRunId((current) => current + 1);
  };

  if (
    !drillId ||
    (!drill && !isPersonalizedDrill) ||
    !promptText.trim()
  ) {
    return <Navigate to="/practice" replace />;
  }

  const coveredKeys =
    targetKeys.length > 0
      ? targetKeys
          .map((key) => (key === ' ' ? 'Space' : key.toUpperCase()))
          .join(' ')
      : 'All letters and punctuation';

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8">
      <nav aria-label="Breadcrumb">
        <Link
          to="/practice"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to Practice
        </Link>
      </nav>

      <header className="space-y-3">
        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
          PRACTICE DRILL
        </p>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>

          <p className="mt-2 text-slate-600">
            Focus on accuracy, maintain a steady rhythm, and use the
            highlighted finger guidance to improve your technique.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
            {drill?.difficulty ?? 'Personalized'}
          </span>

          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
            {drill?.estimatedMinutes ?? 'Custom'} min
          </span>
        </div>
      </header>

      <section
        aria-label="Drill information"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2 className="mb-2 text-sm font-bold text-slate-900">
          Keys covered
        </h2>

        <p className="break-words font-mono text-sm leading-6 text-slate-600">
          {coveredKeys}
        </p>
      </section>

      <section aria-label="Typing practice" className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Your typing exercise
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Type the displayed text to complete this drill.
          </p>
        </div>

        <TypingExerciseCanvas
          key={`${drillId}-${runId}`}
          promptText={promptText}
          showVirtualKeyboard
          onComplete={handleCompletion}
          completionReady={completionReady}
          completionError={completionError}
          onContinue={() => navigate('/practice')}
          continueLabel="Back to Practice"
        />
      </section>

      {completionSaved && (
        <section
          aria-label="Practice session saved"
          className="rounded-2xl border border-green-200 bg-green-50 p-5"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
              ✓
            </span>

            <div>
              <h2 className="font-bold text-green-900">
                Practice session saved!
              </h2>

              <p className="text-sm text-green-800">
                Your session and key statistics have been updated.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRepeat}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Repeat Drill
            </button>

            <button
              type="button"
              onClick={() => navigate('/practice')}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Back to Practice
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

export default PracticeRunnerPage;
