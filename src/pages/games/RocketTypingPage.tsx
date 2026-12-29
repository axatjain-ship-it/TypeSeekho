import './RocketTypingPage.css';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { db } from '../../db';
import { recordKeyOutcomes } from '../../db/keyStatsRepo';
import { evaluateAndUnlockAchievements } from '../../engine/achievements';
import { createGameLoop } from '../../games/common/gameLoop';
import {
  createInitialRocketTypingState,
  handleRocketTypingKey,
  type RocketTypingConfig,
  type RocketTypingStage,
  type RocketTypingState,
  updateRocketTyping,
} from '../../games/rocketTyping/engine';

const GAME_TYPE = 'rocket-typing';

const GAME_CONFIG: RocketTypingConfig = {
  stageDurationMs: 45_000,
  wordsPerStage: 10,
  baseThrust: 6,
  descentRatePerSecond: 0.35,
  flightGracePeriodMs: 5_000,
  maxMultiplier: 3,
  streakStep: 5,
  multiplierStep: 0.5,
  // Each target is one letter. The engine's word-completion logic is reused
  // so the existing scoring, stages, and persistence remain compatible.
  words: {
    1: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'a', 's', 'd'],
    2: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    3: ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'z', 'x', 'c'],
    4: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'],
  },
};

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

const FINGER_COLORS: Record<string, string> = {
  q: 'finger-pink',
  a: 'finger-pink',
  z: 'finger-pink',
  w: 'finger-orange',
  s: 'finger-orange',
  x: 'finger-orange',
  e: 'finger-yellow',
  d: 'finger-yellow',
  c: 'finger-yellow',
  r: 'finger-green',
  f: 'finger-green',
  v: 'finger-green',
  t: 'finger-green',
  g: 'finger-green',
  b: 'finger-green',
  y: 'finger-blue',
  h: 'finger-blue',
  n: 'finger-blue',
  u: 'finger-blue',
  j: 'finger-blue',
  m: 'finger-blue',
  i: 'finger-purple',
  k: 'finger-purple',
  o: 'finger-violet',
  l: 'finger-violet',
  p: 'finger-rose',
};

const STAGE_LABELS: Record<RocketTypingStage, string> = {
  1: 'Home row',
  2: 'Top row',
  3: 'Bottom row',
  4: 'Full launch',
};

function accuracyOf(game: RocketTypingState): number {
  const outcomes = Object.values(game.keyOutcomes).filter(
    (item) => item.key !== ' ',
  );

  const correct = outcomes.reduce((sum, item) => sum + item.correct, 0);
  const incorrect = outcomes.reduce((sum, item) => sum + item.incorrect, 0);
  const total = correct + incorrect;

  return total === 0 ? 100 : (correct / total) * 100;
}

function formatTime(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000);

  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function getWpm(game: RocketTypingState): number {
  const minutes = game.totalElapsedMs / 60_000;

  if (minutes <= 0) return 0;

  // Conventional typing WPM: five keystrokes count as one word.
  const correctLetters = Object.values(game.keyOutcomes).reduce(
    (sum, item) => sum + (item.key === ' ' ? 0 : item.correct),
    0,
  );

  return Math.round(correctLetters / 5 / minutes);
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rocket-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function RocketTypingPage() {
  const [game, setGame] = useState<RocketTypingState>(() =>
    createInitialRocketTypingState(GAME_CONFIG),
  );

  const [paused, setPaused] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const gameRef = useRef(game);
  const loopRef = useRef<ReturnType<typeof createGameLoop> | null>(null);
  const pausedRef = useRef(false);

  const savedRef = useRef(false);
  const savingRef = useRef(false);

  // Track each persistence step separately to make retries safe.
  const gameRecordSavedRef = useRef(false);
  const keyStatsSavedRef = useRef(false);

  const sessionIdRef = useRef<string>(crypto.randomUUID());
  const launchTimerRef = useRef<number | null>(null);

  const syncGame = useCallback((next: RocketTypingState) => {
    gameRef.current = next;
    setGame(next);
  }, []);

  // Save the completed game, key statistics, and newly unlocked achievements.
  const saveGame = useCallback(async (finalGame: RocketTypingState) => {
    if (savedRef.current || savingRef.current) return;

    savingRef.current = true;
    setSaving(true);
    setSaveError(null);

    try {
      // Step 1: Save the game session only once.
      if (!gameRecordSavedRef.current) {
        await db.gameSessions.add({
          id: sessionIdRef.current,
          gameType: GAME_TYPE,
          score: finalGame.score,
          accuracy: accuracyOf(finalGame),
          durationMs: finalGame.totalElapsedMs,
          stageReached: finalGame.stage,
          createdAt: Date.now(),
        });

        gameRecordSavedRef.current = true;
      }

      // Step 2: Save key statistics only once.
      if (!keyStatsSavedRef.current) {
        await recordKeyOutcomes(Object.values(finalGame.keyOutcomes));

        keyStatsSavedRef.current = true;
      }

      // Step 3: Evaluate and persist newly unlocked achievements.
      await evaluateAndUnlockAchievements();

      savedRef.current = true;
      setSaved(true);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Could not save this flight.',
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, []);

  const finishGame = useCallback(
    (finalGame: RocketTypingState) => {
      syncGame(finalGame);

      loopRef.current?.pause();

      pausedRef.current = false;
      setPaused(false);

      void saveGame(finalGame);
    },
    [saveGame, syncGame],
  );

  const restart = useCallback(() => {
    loopRef.current?.stop();

    if (launchTimerRef.current !== null) {
      window.clearTimeout(launchTimerRef.current);
    }

    launchTimerRef.current = null;

    setIsLaunching(false);

    savedRef.current = false;
    savingRef.current = false;

    gameRecordSavedRef.current = false;
    keyStatsSavedRef.current = false;

    pausedRef.current = false;

    sessionIdRef.current = crypto.randomUUID();

    setPaused(false);
    setSaved(false);
    setSaving(false);
    setSaveError(null);

    syncGame(createInitialRocketTypingState(GAME_CONFIG));

    loopRef.current?.start();
  }, [syncGame]);

  useEffect(() => {
    const loop = createGameLoop({
      onFrame: ({ deltaMs }) => {
        if (pausedRef.current) return;

        const current = gameRef.current;

        if (current.status !== 'playing') return;

        const next = updateRocketTyping(current, deltaMs, GAME_CONFIG);

        syncGame(next);

        if (next.status === 'failed') {
          finishGame(next);
        }
      },
    });

    loopRef.current = loop;
    loop.start();

    return () => {
      loop.stop();

      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }

      loopRef.current = null;
    };
  }, [finishGame, syncGame]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const current = gameRef.current;

      if (event.key === 'Escape') {
        if (current.status !== 'playing') return;

        event.preventDefault();

        const nextPaused = !pausedRef.current;

        pausedRef.current = nextPaused;
        setPaused(nextPaused);

        if (nextPaused) {
          loopRef.current?.pause();
        } else {
          loopRef.current?.resume();
        }

        return;
      }

      if (pausedRef.current || current.status !== 'playing') return;

      if (!/^[a-zA-Z]$/.test(event.key)) return;

      event.preventDefault();

      if (isLaunching) return;

      const pressed = event.key.toLowerCase();

      const result = handleRocketTypingKey(current, pressed, GAME_CONFIG);

      let next = result.state;

      if (pressed !== current.targetWord) {
        // Record the incorrect key, then clear it so the target can be retried.
        next = handleRocketTypingKey(next, 'Backspace', GAME_CONFIG).state;

        syncGame(next);

        return;
      }

      // Freeze the timer while the rocket flies up to the letter.
      // The target disappears first; after the animation, the next target is revealed.

      // Complete the target immediately when reduced motion is preferred.
      // Otherwise, retain the existing rocket launch animation.
      next = handleRocketTypingKey(next, ' ', GAME_CONFIG).state;

      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        if (next.status === 'completed' || next.status === 'failed') {
          finishGame(next);
        } else {
          syncGame(next);
        }

        return;
      }

      setIsLaunching(true);
      loopRef.current?.pause();

      launchTimerRef.current = window.setTimeout(() => {
        setIsLaunching(false);

        if (next.status === 'completed' || next.status === 'failed') {
          finishGame(next);
        } else {
          syncGame(next);

          if (!pausedRef.current) {
            loopRef.current?.resume();
          }
        }

        launchTimerRef.current = null;
      }, 560);
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [finishGame, isLaunching, syncGame]);

  const targetKey = game.targetWord[0] ?? '';

  const progress = Math.min(
    100,
    (game.wordsCompletedThisStage / GAME_CONFIG.wordsPerStage!) * 100,
  );

  const altitude = Math.min(100, Math.max(0, game.altitude));

  const ended = game.status !== 'playing';

  const accuracy = accuracyOf(game);

  const keyboard = useMemo(() => KEY_ROWS, []);

  const togglePause = () => {
    if (ended) return;

    const nextPaused = !pausedRef.current;

    pausedRef.current = nextPaused;
    setPaused(nextPaused);

    if (nextPaused) {
      loopRef.current?.pause();
    } else {
      loopRef.current?.resume();
    }
  };

  return (
    <main className="rocket-game-page">
      <header className="rocket-game-header">
        <div>
          <a className="rocket-back-link" href="/play">
            ← All games
          </a>

          <p className="rocket-eyebrow">TYPESEEKHO SPACE ACADEMY</p>

          <h1>Rocket Typing</h1>

          <p className="rocket-subtitle">
            Hit the right keys. Build your streak. Launch into space.
          </p>
        </div>

        <button
          className="rocket-pause-button"
          type="button"
          onClick={togglePause}
          disabled={ended || isLaunching}
        >
          {paused ? 'Resume' : 'Pause'} <span>· Esc</span>
        </button>
      </header>

      <section className="rocket-hud" aria-label="Mission statistics">
        <Stat label="Score" value={game.score.toLocaleString()} />
        <Stat label="Streak" value={`${game.streak} 🔥`} />
        <Stat label="Multiplier" value={`${game.multiplier.toFixed(1)}×`} />
        <Stat label="Time left" value={formatTime(game.stageTimeRemainingMs)} />
      </section>

      <section
        className={`rocket-scene ${paused ? 'is-paused' : ''} ${isLaunching ? 'is-launching' : ''}`}
        aria-label="Rocket flight display"
      >
        <div className="rocket-scene-sky" />
        <div className="rocket-stars-layer" />
        <div className="rocket-nebula" />
        <div className="rocket-moon moon-one" />
        <div className="rocket-moon moon-two" />

        <div className="rocket-cloud cloud-one">
          <i />
          <i />
          <i />
        </div>

        <div className="rocket-cloud cloud-two">
          <i />
          <i />
          <i />
        </div>

        <div className="rocket-cloud cloud-three">
          <i />
          <i />
          <i />
        </div>

        <div className="rocket-scene-topline">
          <span>
            STAGE {game.stage} <b>/ 4</b>
          </span>

          <span>{STAGE_LABELS[game.stage]}</span>

          <span>ALTITUDE {Math.round(game.altitude)} m</span>
        </div>

        <div
          className={`rocket-target-wrap ${isLaunching ? 'target-hit' : ''}`}
          key={`${game.stage}-${game.wordIndex}-${game.wordsCompleted}`}
        >
          <span
            className={`rocket-target-letter ${FINGER_COLORS[targetKey] ?? ''}`}
          >
            {targetKey.toUpperCase()}
          </span>

          <span className="rocket-target-caption">TYPE THIS KEY</span>
        </div>

        <div className="rocket-ship-wrap">
          <div className="rocket-exhaust">
            <i />
            <i />
            <i />
          </div>

          <img
            className="rocket-ship-image"
            src="/rocket-launcher.webp"
            alt="Rocket"
          />

          <div className="rocket-engine-glow" />
        </div>

        <div className="rocket-scene-ground" />

        {paused && (
          <div className="rocket-overlay">
            <strong>MISSION PAUSED</strong>
            <span>Press Esc or Resume when ready</span>
          </div>
        )}

        {ended && (
          <div className="rocket-overlay">
            <strong>
              {game.status === 'completed'
                ? 'MISSION COMPLETE!'
                : 'FLIGHT ENDED'}
            </strong>

            <span>
              {game.status === 'completed'
                ? 'You cleared every training stage.'
                : 'Keep practising to stay airborne.'}
            </span>
          </div>
        )}
      </section>

      <section className="rocket-progress-grid" aria-label="Mission progress">
        <div className="rocket-progress-card">
          <div>
            <span>Flight altitude</span>
            <strong>{Math.round(altitude)}%</strong>
          </div>

          <div className="rocket-progress-track">
            <i style={{ width: `${altitude}%` }} />
          </div>
        </div>

        <div className="rocket-progress-card">
          <div>
            <span>Stage completion</span>

            <strong>
              {game.wordsCompletedThisStage}/{GAME_CONFIG.wordsPerStage}
            </strong>
          </div>

          <div className="rocket-progress-track stage-track">
            <i style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <section className="rocket-training-panel">
        <div className="rocket-training-heading">
          <div>
            <p className="rocket-eyebrow">LIVE TRAINING</p>

            <h2>{ended ? 'Flight report' : 'Type the glowing letter'}</h2>
          </div>

          <span className="rocket-live-indicator">
            {ended ? 'MISSION OVER' : paused ? 'PAUSED' : '● LIVE'}
          </span>
        </div>

        <div className="rocket-target-readout">
          <span
            className={`rocket-readout-key ${FINGER_COLORS[targetKey] ?? ''}`}
          >
            {targetKey.toUpperCase()}
          </span>

          <p>
            {ended
              ? 'Press restart to launch another mission.'
              : 'Use the highlighted key on your physical keyboard.'}
          </p>
        </div>

        <div className="rocket-keyboard" aria-label="On-screen keyboard">
          {keyboard.map((row, rowIndex) => (
            <div className={`rocket-key-row row-${rowIndex + 1}`} key={row}>
              {row.split('').map((key) => (
                <button
                  type="button"
                  className={`rocket-key ${FINGER_COLORS[key] ?? ''} ${targetKey === key ? 'is-target' : ''}`}
                  key={key}
                  aria-label={`${key} key${targetKey === key ? ', target' : ''}`}
                  disabled={ended || paused || isLaunching}
                  onClick={() =>
                    window.dispatchEvent(
                      new KeyboardEvent('keydown', { key, bubbles: true }),
                    )
                  }
                >
                  {key}
                </button>
              ))}
            </div>
          ))}

          <div className="rocket-keyboard-legend">
            <span>
              <i className="legend-left" /> Left hand
            </span>

            <span>
              <i className="legend-right" /> Right hand
            </span>

            <span>Colour groups = finger zones</span>
          </div>
        </div>

        <p className="rocket-keyboard-hint">
          Correct key = thrust boost · Wrong key = streak reset · Esc = pause
        </p>
      </section>

      {ended && (
        <section className="rocket-debrief" aria-label="Mission debrief">
          <p className="rocket-eyebrow">MISSION DEBRIEF</p>

          <h2>
            {game.status === 'completed'
              ? 'You made it to orbit!'
              : 'Every launch makes you better.'}
          </h2>

          <div className="rocket-debrief-stats">
            <Stat label="Stage reached" value={`${game.stage}/4`} />
            <Stat label="Score" value={game.score} />
            <Stat label="Accuracy" value={`${accuracy.toFixed(1)}%`} />
            <Stat label="Typing WPM" value={getWpm(game)} />
          </div>

          <div className="rocket-debrief-actions">
            <button
              className="rocket-launch-button"
              type="button"
              onClick={restart}
            >
              ↻ Launch again
            </button>

            <span aria-live="polite">
              {saving
                ? 'Saving locally…'
                : saved
                  ? '✓ Results saved on this device'
                  : 'Results not saved yet'}
            </span>
          </div>

          {saveError && (
            <div className="rocket-save-error">
              <p>{saveError}</p>

              <button type="button" onClick={() => void saveGame(game)}>
                Retry save
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
