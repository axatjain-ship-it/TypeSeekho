import { useCallback, useEffect, useRef, useState } from 'react';

import { db } from '../../db';
import { recordKeyOutcomes } from '../../db/keyStatsRepo';
import { evaluateAndUnlockAchievements } from '../../engine/achievements';
import {
  type CatchTheLetterState,
  createInitialCatchTheLetterState,
  handleCatchTheLetterKey,
  updateCatchTheLetter,
} from '../../games/catchTheLetter/engine';
import { createGameLoop } from '../../games/common/gameLoop';

const GAME_TYPE = 'catch-the-letter';

function getAccuracy(game: CatchTheLetterState): number {
  const outcomes = Object.values(game.keyOutcomes);

  const correct = outcomes.reduce((total, item) => total + item.correct, 0);
  const incorrect = outcomes.reduce((total, item) => total + item.incorrect, 0);

  const total = correct + incorrect;

  return total === 0 ? 0 : (correct / total) * 100;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3 text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}

export function CatchTheLetterPage() {
  const [game, setGame] = useState<CatchTheLetterState>(() =>
    createInitialCatchTheLetterState(),
  );

  const [isPaused, setIsPaused] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const gameRef = useRef(game);
  const loopRef = useRef<ReturnType<typeof createGameLoop> | null>(null);
  const savedRef = useRef(false);

  const syncGame = useCallback((next: CatchTheLetterState) => {
    gameRef.current = next;
    setGame(next);
  }, []);

  // Persist the completed game, update key statistics, and evaluate achievements.
  const saveCompletedGame = useCallback(
    async (finalGame: CatchTheLetterState) => {
      if (savedRef.current) {
        return;
      }

      savedRef.current = true;
      setIsSaving(true);
      setSaveError(null);

      try {
        await db.gameSessions.add({
          id: crypto.randomUUID(),
          gameType: GAME_TYPE,
          score: finalGame.score,
          accuracy: getAccuracy(finalGame),
          durationMs: finalGame.elapsedMs,
          createdAt: Date.now(),
        });

        setIsSaved(true);
      } catch (error) {
        savedRef.current = false;

        setSaveError(
          error instanceof Error
            ? error.message
            : 'Could not save your game results.',
        );

        setIsSaving(false);
        return;
      }

      const errors: string[] = [];

      // Update cumulative key-level statistics.
      try {
        await recordKeyOutcomes(Object.values(finalGame.keyOutcomes));
      } catch {
        errors.push('Key statistics could not be updated.');
      }

      // Evaluate and save newly unlocked achievements.
      try {
        await evaluateAndUnlockAchievements();
      } catch {
        errors.push('Achievements could not be updated.');
      }

      if (errors.length > 0) {
        setSaveError(errors.join(' '));
      }

      setIsSaving(false);
    },
    [],
  );

  const startNewGame = useCallback(() => {
    loopRef.current?.stop();

    const initialState = createInitialCatchTheLetterState();

    savedRef.current = false;
    setIsPaused(false);
    setIsSaved(false);
    setIsSaving(false);
    setSaveError(null);

    syncGame(initialState);

    loopRef.current?.start();
  }, [syncGame]);

  // Create and start the reusable game loop.
  useEffect(() => {
    const loop = createGameLoop({
      onFrame: ({ deltaMs }) => {
        const currentGame = gameRef.current;

        if (currentGame.status !== 'playing') {
          return;
        }

        const nextGame = updateCatchTheLetter(currentGame, deltaMs);

        gameRef.current = nextGame;
        setGame(nextGame);

        if (nextGame.status === 'gameOver') {
          loop.pause();
          setIsPaused(false);

          // Save from the animation-frame callback, not a React effect.
          void saveCompletedGame(nextGame);
        }
      },
    });

    loopRef.current = loop;
    loop.start();

    return () => {
      loop.stop();
      loopRef.current = null;
    };
  }, [saveCompletedGame]);

  // Keyboard input and Escape pause/resume.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();

        if (gameRef.current.status !== 'playing') {
          return;
        }

        if (isPaused) {
          loopRef.current?.resume();
          setIsPaused(false);
        } else {
          loopRef.current?.pause();
          setIsPaused(true);
        }

        return;
      }

      if (isPaused || gameRef.current.status !== 'playing') {
        return;
      }

      if (event.key.length !== 1 || !/^[a-zA-Z]$/.test(event.key)) {
        return;
      }

      event.preventDefault();

      const result = handleCatchTheLetterKey(
        gameRef.current,
        event.key.toLowerCase(),
      );

      syncGame(result.state);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPaused, syncGame]);

  const accuracy = getAccuracy(game);

  const handlePauseResume = () => {
    if (game.status !== 'playing') {
      return;
    }

    if (isPaused) {
      loopRef.current?.resume();
      setIsPaused(false);
    } else {
      loopRef.current?.pause();
      setIsPaused(true);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            TYPING GAME
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
            Catch the Letter
          </h1>

          <p className="mt-2 text-sm text-ink-soft">
            Type the falling letters before they reach the bottom.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePauseResume}
          disabled={game.status !== 'playing'}
          className="rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </header>

      {/* Game HUD */}
      <section
        aria-label="Game statistics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <Stat label="Score" value={game.score} />
        <Stat label="Streak" value={game.streak} />
        <Stat label="Level" value={game.level} />

        <Stat
          label="Lives"
          value={`${'❤️'.repeat(game.lives)}${'🖤'.repeat(
            Math.max(0, game.maxLives - game.lives),
          )}`}
        />
      </section>

      {/* Game area */}
      <section
        aria-label="Catch the Letter game area"
        className="relative h-[480px] overflow-hidden rounded-2xl border border-border bg-slate-950"
      >
        {/* Game instructions */}
        <div className="absolute left-4 top-4 z-10 text-xs text-slate-400">
          Press the matching letter on your keyboard
        </div>

        {/* Falling letters */}
        {game.letters.map((letter) => (
          <div
            key={letter.id}
            className="absolute flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-300/40 bg-cyan-400/15 text-2xl font-bold uppercase text-cyan-200 shadow-lg shadow-cyan-500/10"
            style={{
              left: `${letter.x * 100}%`,
              top: `${letter.y * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {letter.char}
          </div>
        ))}

        {/* Ground line */}
        <div className="absolute bottom-0 left-0 h-1 w-full bg-rose-500" />

        {/* Pause overlay */}
        {isPaused && game.status === 'playing' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/85 p-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white">Paused</h2>

              <p className="mt-2 text-slate-300">
                Take a break. Your game is waiting.
              </p>

              <button
                type="button"
                onClick={handlePauseResume}
                className="mt-6 rounded-control bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-hover"
              >
                Resume Game
              </button>

              <p className="mt-4 text-xs text-slate-400">Press ESC to resume</p>
            </div>
          </div>
        )}

        {/* Game over overlay */}
        {game.status === 'gameOver' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/90 p-6">
            <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-rose-400">
                GAME OVER
              </p>

              <h2 className="mt-2 text-3xl font-bold text-white">
                Great effort!
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-800 p-4">
                  <p className="text-xs text-slate-400">Final score</p>
                  <p className="mt-1 text-3xl font-bold text-white">
                    {game.score}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-800 p-4">
                  <p className="text-xs text-slate-400">Accuracy</p>
                  <p className="mt-1 text-3xl font-bold text-white">
                    {accuracy.toFixed(1)}%
                  </p>
                </div>

                <div className="rounded-xl bg-slate-800 p-4">
                  <p className="text-xs text-slate-400">Best streak</p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {game.bestStreak}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-800 p-4">
                  <p className="text-xs text-slate-400">Level reached</p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {game.level}
                  </p>
                </div>
              </div>

              <div className="mt-5 text-sm text-slate-300">
                {isSaving && 'Saving your results...'}
                {isSaved && !saveError && 'Your results have been saved.'}

                {saveError && (
                  <p role="alert" className="text-rose-400">
                    {saveError}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={startNewGame}
                className="mt-6 w-full rounded-control bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
        <p>
          Accuracy: <strong className="text-ink">{accuracy.toFixed(1)}%</strong>
        </p>

        <p>
          Time:{' '}
          <strong className="text-ink">
            {Math.floor(game.elapsedMs / 1000)}s
          </strong>
        </p>

        <p>Press ESC to pause</p>
      </footer>
    </main>
  );
}
