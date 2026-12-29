import { useEffect, useState } from 'react';

import type { TypingExerciseCompletion } from '../components/typing/TypingExerciseCanvas';
import { TypingExerciseCanvas } from '../components/typing/TypingExerciseCanvas';
import { PhysicalKeyboardNotice } from '../components/ui/PhysicalKeyboardNotice';
import type {
  PracticeDrill,
  PracticeDrillGroup,
} from '../config/practiceDrills';
import { practiceDrills } from '../config/practiceDrills';
import { getAllKeyStats, recordKeyOutcomes } from '../db/keyStatsRepo';
import { savePracticeSession } from '../db/practiceRepo';
import { evaluateAndUnlockAchievements } from '../engine/achievements';
import { generateWeakKeyDrill } from '../engine/drillGenerator';
import { aggregateKeyOutcomes } from '../engine/keyOutcomeAccumulator';
import { detectWeakKeys } from '../engine/weakKeys';
import type { KeyStat } from '../types/db';

interface ActivePractice {
  id: string;
  title: string;
  promptText: string;
  targetKeys: readonly string[];
}

const PRACTICE_SECTIONS: {
  id: PracticeDrillGroup;
  title: string;
  description: string;
}[] = [
  {
    id: 'row',
    title: 'Row Drills',
    description: 'Build familiarity with each keyboard row.',
  },
  {
    id: 'hand',
    title: 'Hand Drills',
    description: 'Improve coordination between your left and right hands.',
  },
  {
    id: 'real-typing',
    title: 'Real Typing',
    description: 'Practice everyday words and complete sentences.',
  },
];

function getCoveredKeys(drill: PracticeDrill): string {
  if (drill.targetKeys.length === 0) {
    return 'All letters';
  }

  return drill.targetKeys
    .map((key) => (key === ' ' ? 'Space' : key.toUpperCase()))
    .join(' ');
}

function PracticeCard({
  drill,
  onPractice,
}: {
  drill: PracticeDrill;
  onPractice: (drill: PracticeDrill) => void;
}) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          {drill.difficulty}
        </span>

        <span className="text-xs text-slate-500">
          {drill.estimatedMinutes} min
        </span>
      </div>

      <h3 className="mb-2 text-lg font-bold text-slate-900">{drill.title}</h3>

      <p className="mb-4 flex-1 text-sm leading-6 text-slate-600">
        {drill.description}
      </p>

      <div className="mb-4 border-t border-slate-100 pt-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Keys covered
        </p>

        <p className="break-words font-mono text-xs leading-6 text-slate-700">
          {getCoveredKeys(drill)}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onPractice(drill)}
        aria-label={`Practice ${drill.title}`}
        className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
      >
        Practice →
      </button>
    </article>
  );
}

export function PracticePage() {
  const [keyStats, setKeyStats] = useState<KeyStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePractice, setActivePractice] = useState<ActivePractice | null>(
    null,
  );

  const [completionReady, setCompletionReady] = useState(true);
  const [completionError, setCompletionError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadKeyStats() {
      try {
        const stats = await getAllKeyStats();

        if (isActive) {
          setKeyStats(stats);
          setError(null);
        }
      } catch {
        if (isActive) {
          setError('Unable to load your typing statistics. Please try again.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadKeyStats();

    return () => {
      isActive = false;
    };
  }, []);

  const weakKeyAnalysis = detectWeakKeys(keyStats);
  const weakKeys = weakKeyAnalysis.weakKeys;
  const weakKeyNames = weakKeys.map((item) => item.key);
  const personalizedPrompt = generateWeakKeyDrill(weakKeyNames);

  function startPractice(drill: PracticeDrill) {
    setCompletionReady(true);
    setCompletionError(null);

    setActivePractice({
      id: drill.id,
      title: drill.title,
      promptText: drill.prompts[0],
      targetKeys: drill.targetKeys,
    });
  }

  function startWeakKeyPractice() {
    if (!personalizedPrompt) return;

    setCompletionReady(true);
    setCompletionError(null);

    setActivePractice({
      id: 'personalized-weak-keys',
      title: 'Personalized Weak-Key Drill',
      promptText: personalizedPrompt,
      targetKeys: weakKeyNames,
    });
  }

  async function handlePracticeCompletion(result: TypingExerciseCompletion) {
    if (!activePractice) return;

    setCompletionReady(false);
    setCompletionError(null);

    try {
      // Save the completed practice session.
      const sessionId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      await savePracticeSession({
        id: sessionId,
        drillType: activePractice.id,
        wpm: result.netWpm,
        accuracy: result.accuracy,
        durationMs: result.durationMs,
        createdAt: Date.now(),
      });

      const errors: string[] = [];

      // Update cumulative key statistics.
      try {
        await recordKeyOutcomes(aggregateKeyOutcomes(result.keyOutcomes));
      } catch {
        errors.push(
          'Practice was saved, but key statistics could not be updated.',
        );
      }

      // Check for newly unlocked achievements.
      try {
        await evaluateAndUnlockAchievements();
      } catch {
        errors.push(
          'Practice was saved, but achievements could not be updated.',
        );
      }

      if (errors.length > 0) {
        setCompletionError(errors.join(' '));
      }

      // Refresh key statistics for personalized recommendations.
      try {
        const stats = await getAllKeyStats();
        setKeyStats(stats);
      } catch {
        // A refresh failure should not invalidate the saved practice session.
      }
    } catch (error) {
      setCompletionError(
        error instanceof Error
          ? `Could not save your practice session: ${error.message}`
          : 'Could not save your practice session.',
      );
    } finally {
      setCompletionReady(true);
    }
  }

  function handleBackToDrills() {
    setActivePractice(null);
    setCompletionReady(true);
    setCompletionError(null);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
          Build your typing skills
        </p>

        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          Practice Hub
        </h1>

        <p className="max-w-2xl text-slate-600">
          Choose a focused drill, strengthen your keyboard skills, and improve
          your typing accuracy one session at a time.
        </p>
      </header>
      <PhysicalKeyboardNotice />

      <section
        aria-label="Personalized practice recommendation"
        className="mb-10 overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 sm:p-8"
      >
        <div className="max-w-3xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-700">
            Personalized practice
          </p>

          {isLoading ? (
            <p role="status" className="text-sm text-slate-600">
              Analyzing your typing statistics...
            </p>
          ) : error ? (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          ) : weakKeyAnalysis.status === 'INSUFFICIENT_DATA' ? (
            <>
              <h2 className="mb-2 text-2xl font-bold text-slate-900">
                Ready to discover your weak keys?
              </h2>

              <p className="text-sm leading-6 text-slate-600">
                Keep practicing lessons and typing drills. Once you have at
                least five recorded attempts on a key, TypeSeekho can identify
                which keys need extra attention and create a personalized drill
                for you.
              </p>
            </>
          ) : weakKeys.length > 0 ? (
            <>
              <h2 className="mb-2 text-2xl font-bold text-slate-900">
                Improve your weakest keys
              </h2>

              <p className="mb-4 text-sm leading-6 text-slate-600">
                These keys currently have accuracy below 85%. Practice them with
                a drill generated from your typing statistics.
              </p>

              <div className="mb-5 flex flex-wrap gap-2">
                {weakKeys.map((item) => (
                  <span
                    key={item.key}
                    className="rounded-lg border border-blue-200 bg-white px-3 py-2 font-mono text-sm font-bold text-blue-800"
                    title={`${item.accuracy.toFixed(1)}% accuracy`}
                  >
                    {item.key.toUpperCase()} · {item.accuracy.toFixed(0)}%
                  </span>
                ))}
              </div>

              <button
                type="button"
                aria-label="Practice Weak Keys"
                onClick={startWeakKeyPractice}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Practice Weak Keys →
              </button>
            </>
          ) : (
            <>
              <h2 className="mb-2 text-2xl font-bold text-slate-900">
                Great work! Your tracked keys are looking strong.
              </h2>

              <p className="text-sm leading-6 text-slate-600">
                None of your sufficiently practiced keys currently fall below
                85% accuracy. Keep practicing to maintain your progress.
              </p>
            </>
          )}
        </div>
      </section>

      {activePractice && (
        <section
          aria-label="Selected typing practice"
          className="mb-10 rounded-2xl border border-blue-200 bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-blue-600">
                Selected practice
              </p>

              <h2 className="text-xl font-bold text-slate-900">
                {activePractice.title}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Keys covered:{' '}
                {activePractice.targetKeys.length > 0
                  ? activePractice.targetKeys
                      .map((key) => key.toUpperCase())
                      .join(', ')
                  : 'All letters'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleBackToDrills}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Back to drills
            </button>
          </div>

          <TypingExerciseCanvas
            key={activePractice.id}
            promptText={activePractice.promptText}
            showVirtualKeyboard
            onComplete={handlePracticeCompletion}
            completionReady={completionReady}
            completionError={completionError}
            onContinue={handleBackToDrills}
            continueLabel="Back to drills"
          />
        </section>
      )}

      <div className="space-y-10">
        {PRACTICE_SECTIONS.map((section) => {
          const sectionDrills = practiceDrills.filter(
            (drill) => drill.group === section.id,
          );

          return (
            <section key={section.id} aria-labelledby={`${section.id}-heading`}>
              <div className="mb-5">
                <h2
                  id={`${section.id}-heading`}
                  className="text-xl font-bold text-slate-900"
                >
                  {section.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {section.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {sectionDrills.map((drill) => (
                  <PracticeCard
                    key={drill.id}
                    drill={drill}
                    onPractice={startPractice}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

export default PracticePage;
