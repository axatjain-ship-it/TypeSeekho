import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { PhysicalKeyboardNotice } from '../components/ui/PhysicalKeyboardNotice';
import { getTypingTestBest } from '../db/testRepo';

const DURATIONS = [
  { label: '1 minute', seconds: 60 },
  { label: '2 minutes', seconds: 120 },
  { label: '3 minutes', seconds: 180 },
  { label: '5 minutes', seconds: 300 },
] as const;

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;

type Difficulty = (typeof DIFFICULTIES)[number];

interface PersonalBest {
  bestWpm: number;
  bestAccuracy: number;
  hasTests: boolean;
}

export function TypingTestPage() {
  const navigate = useNavigate();

  const [duration, setDuration] = useState(60);
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');

  const [personalBest, setPersonalBest] = useState<PersonalBest | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPersonalBest() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getTypingTestBest();

        if (!isMounted) return;

        setPersonalBest({
          bestWpm: result.bestWpm?.netWpm ?? 0,
          bestAccuracy: result.bestAccuracy?.accuracy ?? 0,
          hasTests: result.bestWpm !== null || result.bestAccuracy !== null,
        });
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your personal best.',
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadPersonalBest();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleStartTest() {
    navigate('/test/run', {
      state: {
        durationSeconds: duration,
        difficulty: difficulty.toLowerCase(),
      },
    });
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8">
      <nav aria-label="Breadcrumb">
        <Link
          to="/"
          className="text-sm font-medium text-blue-600 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          ← Back to Home
        </Link>
      </nav>

      <header className="space-y-3">
        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
          TIMED ASSESSMENT
        </p>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Typing Tests
          </h1>

          <p className="mt-2 max-w-2xl text-slate-600">
            Test your typing speed and accuracy with curated passages. Choose
            your difficulty and duration, then challenge yourself to beat your
            personal best.
          </p>
        </div>
      </header>
      <PhysicalKeyboardNotice />

      <section
        aria-label="Personal best"
        className="rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="mb-5">
          <p className="text-sm font-semibold text-slate-600">
            YOUR PERSONAL BEST
          </p>

          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Your typing records
          </h2>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-600" role="status">
            Loading your records...
          </p>
        ) : error ? (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-blue-50 p-5">
              <p className="text-sm font-medium text-blue-700">Best Net WPM</p>

              <p className="mt-2 text-4xl font-bold text-blue-900">
                {personalBest?.bestWpm ?? 0}
              </p>

              <p className="mt-1 text-xs text-blue-700">Words per minute</p>
            </div>

            <div className="rounded-xl bg-green-50 p-5">
              <p className="text-sm font-medium text-green-700">
                Best Accuracy
              </p>

              <div className="mt-2 flex items-center gap-3">
                <p className="text-4xl font-bold text-green-900">
                  {personalBest?.bestAccuracy ?? 0}%
                </p>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                  Personal Best
                </span>
              </div>

              <p className="mt-1 text-xs text-green-700">
                Highest recorded accuracy
              </p>
            </div>
          </div>
        )}

        {!isLoading &&
          !error &&
          personalBest !== null &&
          !personalBest.hasTests && (
            <p className="mt-4 text-sm text-slate-600">
              No typing tests completed yet. Complete your first test to
              establish your personal best!
            </p>
          )}
      </section>

      <section
        aria-label="Test configuration"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="mb-7">
          <h2 className="text-xl font-bold text-slate-900">
            Configure your test
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Select how long you want to type and how challenging the passage
            should be.
          </p>
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-bold text-slate-800">
            1. Select duration
          </legend>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DURATIONS.map((option) => {
              const selected = duration === option.seconds;

              return (
                <button
                  key={option.seconds}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDuration(option.seconds)}
                  className={`rounded-xl border px-4 py-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                    selected
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  {option.label}

                  <span
                    className={`mt-1 block text-xs font-normal ${
                      selected ? 'text-blue-800' : 'text-slate-700'
                    }`}
                  >
                    {option.seconds} seconds
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="mb-3 text-sm font-bold text-slate-800">
            2. Select difficulty
          </legend>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {DIFFICULTIES.map((option) => {
              const selected = difficulty === option;

              const descriptions: Record<Difficulty, string> = {
                Easy: 'Common words and simple sentences',
                Medium: 'Standard prose and punctuation',
                Hard: 'Complex vocabulary and varied punctuation',
              };

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDifficulty(option)}
                  className={`rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                    selected
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`font-bold ${
                      selected ? 'text-blue-800' : 'text-slate-800'
                    }`}
                  >
                    {option}
                  </span>

                  <span className="mt-1 block text-xs text-slate-700">
                    {descriptions[option]}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4">
          <span className="text-sm font-medium text-slate-700">Your test:</span>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
            {DURATIONS.find((item) => item.seconds === duration)?.label}
          </span>

          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
            {difficulty}
          </span>
        </div>

        <button
          type="button"
          onClick={handleStartTest}
          className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Start Test
          <span className="ml-2" aria-hidden="true">
            →
          </span>
        </button>
      </section>
    </main>
  );
}

export default TypingTestPage;
