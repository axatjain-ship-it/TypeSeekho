
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  calculateAccuracy,
  calculateGrossWPM,
  calculateNetWPM,
} from '../../engine/metrics';
import type { KeyOutcomesMap } from '../../engine/typingStateMachine';
import { useTypingEngine } from '../../hooks/useTypingEngine';
import { VirtualKeyboard } from '../keyboard/VirtualKeyboard';
import { LiveStatsBar } from './LiveStatsBar';
import { SessionSummaryModal } from './SessionSummaryModal';
import { TypingPromptDisplay } from './TypingPromptDisplay';

export interface TypingExerciseCompletion {
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  errorCount: number;
  durationMs: number;
  keyOutcomes: KeyOutcomesMap;
}

export interface TypingExerciseCanvasProps {
  promptText: string;
  showVirtualKeyboard?: boolean;
  stars?: number;
  onContinue?: () => void;
  onComplete?: (result: TypingExerciseCompletion) => void;
  completionReady?: boolean;
  completionError?: string | null;
  continueLabel?: string;
  className?: string;
}

interface TypingFeedback {
  key: string | undefined;
  correct: boolean;
  id: number;
}

export function TypingExerciseCanvas({
  promptText,
  showVirtualKeyboard = true,
  stars,
  onContinue,
  onComplete,
  completionReady = true,
  completionError,
  continueLabel = 'Next Lesson / Continue',
  className = '',
}: TypingExerciseCanvasProps) {
  const { state, elapsedMs, reset } = useTypingEngine(promptText);

  const completionReported = useRef(false);
  const previousCursorRef = useRef(state.cursorPosition);
  const previousPromptRef = useRef(promptText);

  const [typingFeedback, setTypingFeedback] = useState<TypingFeedback>({
    key: undefined,
    correct: false,
    id: 0,
  });

  const elapsedMinutes = elapsedMs / 60000;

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

  const grossWpm = calculateGrossWPM(
    state.cursorPosition,
    elapsedMinutes,
  );

  const netWpm = calculateNetWPM(
    grossWpm,
    uncorrectedErrors,
    elapsedMinutes,
  );

  const accuracy = calculateAccuracy(
    correctEntries,
    state.enteredChars.length,
  );

  const targetCharacter = state.promptText[state.cursorPosition];

  const targetKey =
    targetCharacter === ' ' ? 'Space' : targetCharacter;

  // Track typing feedback for the virtual keyboard.
  useEffect(() => {
    if (previousPromptRef.current !== promptText) {
      previousPromptRef.current = promptText;
      previousCursorRef.current = state.cursorPosition;

       
      setTypingFeedback((current) => ({
        ...current,
        key: undefined,
      }));

      return;
    }

    const previousCursor = previousCursorRef.current;
    const currentCursor = state.cursorPosition;

    if (currentCursor > previousCursor) {
      const typedIndex = currentCursor - 1;
      const typedCharacter = state.enteredChars[typedIndex];

      if (typedCharacter !== undefined) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTypingFeedback((current) => ({
          key: typedCharacter === ' ' ? 'Space' : typedCharacter,
          correct:
            typedCharacter === state.promptText[typedIndex],
          id: current.id + 1,
        }));
      }
    } else if (currentCursor < previousCursor) {
      // Clear old feedback when Backspace is pressed.
       
      setTypingFeedback((current) => ({
        ...current,
        key: undefined,
      }));
    }

    previousCursorRef.current = currentCursor;
  }, [
    promptText,
    state.cursorPosition,
    state.enteredChars,
    state.promptText,
  ]);

  // Preserve the original completion callback behavior.
  useEffect(() => {
    if (state.status !== 'completed') {
      completionReported.current = false;
      return;
    }

    if (!onComplete || completionReported.current) {
      return;
    }

    completionReported.current = true;

    onComplete({
      grossWpm,
      netWpm,
      accuracy,
      errorCount: state.errorCount,
      durationMs: elapsedMs,
      keyOutcomes: state.keyOutcomes,
    });
  }, [
    state.status,
    state.errorCount,
    state.keyOutcomes,
    grossWpm,
    netWpm,
    accuracy,
    elapsedMs,
    onComplete,
  ]);

  return (
    <main
      className={`mx-auto flex w-full max-w-5xl flex-col gap-6 ${className}`.trim()}
    >
      <LiveStatsBar
        grossWpm={grossWpm}
        accuracy={accuracy}
        timeMs={elapsedMs}
        errorCount={state.errorCount}
      />

      <TypingPromptDisplay state={state} />

      {showVirtualKeyboard && (
        <VirtualKeyboard
          {...(
            state.status !== 'completed' && targetKey !== undefined
              ? { targetKey }
              : {}
          )}
          {...(
            typingFeedback.key !== undefined
              ? {
                  lastTypedKey: typingFeedback.key,
                  lastTypedCorrect: typingFeedback.correct,
                }
              : {}
          )}
          typingFeedbackId={typingFeedback.id}
          showFingerIndicator
        />
      )}

      {state.status === 'completed' && !completionReady && (
        <p role="status" className="text-center text-sm text-slate-500">
          Saving your lesson results...
        </p>
      )}

      {state.status === 'completed' && completionReady && (
        <>
          {completionError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {completionError}
            </p>
          )}

          <SessionSummaryModal
            netWpm={netWpm}
            grossWpm={grossWpm}
            accuracy={accuracy}
            {...(stars !== undefined ? { stars } : {})}
            keyOutcomes={state.keyOutcomes}
            onTryAgain={reset}
            onContinue={onContinue ?? (() => {})}
            continueLabel={continueLabel}
          />
        </>
      )}
    </main>
  );
}

export default TypingExerciseCanvas;
