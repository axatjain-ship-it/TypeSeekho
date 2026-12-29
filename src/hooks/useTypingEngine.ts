import { useCallback, useEffect, useReducer, useRef, useState } from 'react';

import {
  createInitialTypingState,
  type TypingAction,
  typingReducer,
  type TypingState,
} from '../engine/typingStateMachine';

export interface UseTypingEngineOptions {
  /** Whether keyboard input should be captured. Defaults to true. */
  enabled?: boolean;
  /** Whether Space and Backspace should suppress browser defaults. Defaults to true. */
  preventDefault?: boolean;
}

export interface UseTypingEngineReturn {
  state: TypingState;
  elapsedMs: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  dispatch: (action: TypingAction) => void;
}

export function useTypingEngine(
  promptText: string,
  options: UseTypingEngineOptions = {},
): UseTypingEngineReturn {
  const { enabled = true, preventDefault = true } = options;

  const [state, dispatch] = useReducer(
    typingReducer,
    promptText,
    createInitialTypingState,
  );

  const [elapsedMs, setElapsedMs] = useState(0);

  // Keep elapsed time independent of React render timing.
  const startedAtRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);

  const start = useCallback(() => {
    if (state.status === 'completed' || state.status === 'running') {
      return;
    }

    const now = performance.now();

    if (startedAtRef.current === null) {
      startedAtRef.current = now;
    }

    dispatch({ type: 'START', timestamp: now });
  }, [state.status]);

  const pause = useCallback(() => {
    if (state.status !== 'running') {
      return;
    }

    const now = performance.now();

    if (startedAtRef.current !== null) {
      accumulatedMsRef.current += now - startedAtRef.current;
      startedAtRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }

    dispatch({ type: 'PAUSE' });
  }, [state.status]);

  const reset = useCallback(() => {
    startedAtRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    dispatch({ type: 'RESET' });
  }, []);

  // Keep the visible timer updated while the exercise is running.
  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedMs(
          accumulatedMsRef.current + (performance.now() - startedAtRef.current),
        );
      }
    }, 50);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [state.status]);

  // Stop the clock when the prompt is completed.
  useEffect(() => {
    if (state.status !== 'completed') {
      return;
    }

    if (startedAtRef.current !== null) {
      accumulatedMsRef.current += performance.now() - startedAtRef.current;
      startedAtRef.current = null;
    }

    setElapsedMs(accumulatedMsRef.current);
  }, [state.status]);

  // Capture keyboard input and send it to the pure state machine.
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if ((event.key === ' ' || event.key === 'Backspace') && preventDefault) {
        event.preventDefault();
      }

      if (state.status === 'completed' || state.status === 'paused') {
        return;
      }

      if (event.key === 'Backspace') {
        if (state.status === 'running') {
          dispatch({ type: 'BACKSPACE' });
        }
        return;
      }

      // Ignore non-character keys such as Shift, Tab, and Arrow keys.
      if (event.key.length !== 1) {
        return;
      }

      // Start timing automatically on the first typed character.
      if (state.status === 'idle') {
        const now = performance.now();
        startedAtRef.current = now;
        accumulatedMsRef.current = 0;

        dispatch({ type: 'START', timestamp: now });
      }

      dispatch({ type: 'KEY_PRESS', key: event.key });
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, preventDefault, state.status]);

  return {
    state,
    elapsedMs,
    start,
    pause,
    reset,
    dispatch,
  };
}

export default useTypingEngine;
