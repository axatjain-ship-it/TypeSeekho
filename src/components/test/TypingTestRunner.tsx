import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  calculateAccuracy,
  calculateGrossWPM,
  calculateNetWPM,
} from '../../engine/metrics';
import type { KeyOutcomesMap } from '../../engine/typingStateMachine';
import { useTypingEngine } from '../../hooks/useTypingEngine';
import { VirtualKeyboard } from '../keyboard/VirtualKeyboard';
import { SessionSummaryModal } from '../typing/SessionSummaryModal';
import { TypingPromptDisplay } from '../typing/TypingPromptDisplay';

export interface TypingTestCompletion {
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  errorCount: number;
  durationMs: number;
  keyOutcomes: KeyOutcomesMap;
}

export interface TypingTestRunnerProps {
  promptText: string;
  durationSeconds: number;
  onComplete?: (result: TypingTestCompletion) => void;
  onContinue?: () => void;
  onExit?: () => void;
  showVirtualKeyboard?: boolean;
}

function formatTime(milliseconds: number): string {
  const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function TypingTestRunner({
  promptText,
  durationSeconds,
  onComplete,
  onContinue,
  onExit,
  showVirtualKeyboard = true,
}: TypingTestRunnerProps) {
  const durationMs = durationSeconds * 1000;

  const { state, elapsedMs, pause, reset } = useTypingEngine(promptText, {
    enabled: true,
  });

  const [testElapsedMs, setTestElapsedMs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(showVirtualKeyboard);

  const finishedRef = useRef(false);
  const completionReported = useRef(false);

  const startTime = state.startTime;

  const finishTest = useCallback(
    (finalElapsedMs: number) => {
      if (finishedRef.current) {
        return;
      }

      finishedRef.current = true;

      setTestElapsedMs(Math.min(finalElapsedMs, durationMs));
      setIsFinished(true);

      pause();
    },
    [durationMs, pause],
  );

  // Update the countdown after the first keystroke.
  useEffect(() => {
    if (startTime === null || isFinished) {
      return;
    }

    const updateTimer = () => {
      const elapsed = performance.now() - startTime;
      const safeElapsed = Math.max(0, elapsed);

      if (safeElapsed >= durationMs) {
        finishTest(durationMs);
        return;
      }

      setTestElapsedMs(safeElapsed);
    };

    updateTimer();

    const intervalId = window.setInterval(updateTimer, 50);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [startTime, durationMs, isFinished, finishTest]);

  // Block keyboard input synchronously once the deadline has passed.
  useEffect(() => {
    if (startTime === null || isFinished) {
      return;
    }

    const handleDeadline = (event: KeyboardEvent) => {
      const elapsed = performance.now() - startTime;

      if (elapsed >= durationMs) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        finishTest(durationMs);
      }
    };

    window.addEventListener('keydown', handleDeadline, true);

    return () => {
      window.removeEventListener('keydown', handleDeadline, true);
    };
  }, [startTime, durationMs, isFinished, finishTest]);

  // Finish immediately if the user completes the entire passage.
  useEffect(() => {
    if (state.status === 'completed' && !finishedRef.current) {
      const finalElapsed =
        startTime !== null ? performance.now() - startTime : elapsedMs;

      finishTest(Math.min(finalElapsed, durationMs));
    }
  }, [state.status, startTime, elapsedMs, durationMs, finishTest]);

  const elapsedMinutes = testElapsedMs / 60000;

  const correctEntries = useMemo(
    () =>
      state.enteredChars.reduce(
        (total, character, index) =>
          total + (character === state.promptText[index] ? 1 : 0),
        0,
      ),
    [state.enteredChars, state.promptText],
  );

  const uncorrectedErrors = state.enteredChars.length - correctEntries;

  const grossWpm = calculateGrossWPM(state.cursorPosition, elapsedMinutes);

  const netWpm = calculateNetWPM(grossWpm, uncorrectedErrors, elapsedMinutes);

  const accuracy = calculateAccuracy(correctEntries, state.enteredChars.length);

  const remainingMs = Math.max(0, durationMs - testElapsedMs);

  const targetCharacter = state.promptText[state.cursorPosition];

  const targetKey = targetCharacter === ' ' ? 'Space' : targetCharacter;

  const handleTryAgain = () => {
    finishedRef.current = false;
    completionReported.current = false;
    setIsFinished(false);
    setTestElapsedMs(0);
    reset();
  };

  // Report the final result only once.
  useEffect(() => {
    if (!isFinished || completionReported.current || !onComplete) {
      return;
    }

    completionReported.current = true;

    onComplete({
      grossWpm,
      netWpm,
      accuracy,
      errorCount: state.errorCount,
      durationMs: testElapsedMs,
      keyOutcomes: state.keyOutcomes,
    });
  }, [
    isFinished,
    onComplete,
    grossWpm,
    netWpm,
    accuracy,
    state.errorCount,
    state.keyOutcomes,
    testElapsedMs,
  ]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
      {/* Test header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Typing Test</h1>

          <p className="mt-1 text-sm text-slate-500">
            Complete the passage before the timer runs out.
          </p>
        </div>

        {onExit && (
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Exit Test
          </button>
        )}
      </div>

      {/* Countdown timer */}
      <section
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        aria-live="off"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">Time Remaining</p>

            <p
              className={`mt-1 font-mono text-4xl font-bold tabular-nums ${
                remainingMs <= 10000 ? 'text-red-600' : 'text-slate-900'
              }`}
              role="timer"
              aria-label={`${formatTime(remainingMs)} remaining`}
            >
              {formatTime(remainingMs)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-slate-500">Test Duration</p>
            <p className="mt-1 text-lg font-semibold text-slate-800">
              {durationSeconds} minute
              {durationSeconds === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-[width] duration-100 ${
              remainingMs <= 10000 ? 'bg-red-500' : 'bg-blue-600'
            }`}
            style={{
              width: `${Math.max(
                0,
                Math.min(100, (remainingMs / durationMs) * 100),
              )}%`,
            }}
          />
        </div>

        {startTime === null && !isFinished && (
          <p className="mt-3 text-sm text-slate-500">
            The timer starts automatically when you type your first character.
          </p>
        )}
      </section>

      {/* Live statistics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Gross WPM</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{grossWpm}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Net WPM</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{netWpm}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Accuracy</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{accuracy}%</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Errors</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {state.errorCount}
          </p>
        </div>
      </section>

      {/* Prompt and typing area */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-700">
            Type the passage below
          </h2>

          {showVirtualKeyboard && (
            <button
              type="button"
              onClick={() => setShowKeyboard((current) => !current)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              {showKeyboard ? 'Hide Keyboard' : 'Show Keyboard'}
            </button>
          )}
        </div>

        <div className={isFinished ? 'pointer-events-none opacity-70' : ''}>
          <TypingPromptDisplay state={state} />
        </div>
      </section>

      {/* Optional virtual keyboard */}
      {showKeyboard && !isFinished && (
        <VirtualKeyboard
          {...(targetKey !== undefined ? { targetKey } : {})}
          showFingerIndicator
        />
      )}

      {/* Test completion */}
      {isFinished && (
        <section className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            {remainingMs === 0 ? 'Time is up!' : 'Test completed!'}
          </h2>

          <p className="text-sm text-slate-500">
            Your typing test has ended. Here are your results.
          </p>

          <SessionSummaryModal
            netWpm={netWpm}
            grossWpm={grossWpm}
            accuracy={accuracy}
            keyOutcomes={state.keyOutcomes}
            onTryAgain={handleTryAgain}
            onContinue={onContinue ?? (() => {})}
            {...(onExit ? { onDismiss: onExit } : {})}
            continueLabel="Continue"
          />
        </section>
      )}
    </main>
  );
}

export default TypingTestRunner;
