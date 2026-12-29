import { describe, expect, it } from 'vitest';

import {
  createInitialTypingState,
  typingReducer,
  type TypingState,
} from './typingStateMachine';

function startSession(promptText: string): TypingState {
  const initialState = createInitialTypingState(promptText);

  return typingReducer(initialState, {
    type: 'START',
    timestamp: 1000,
  });
}

function pressKeys(state: TypingState, keys: string): TypingState {
  return [...keys].reduce(
    (currentState, key) =>
      typingReducer(currentState, {
        type: 'KEY_PRESS',
        key,
      }),
    state,
  );
}

describe('Typing state machine', () => {
  describe('Initial state and START', () => {
    it('creates an idle session with empty input', () => {
      const state = createInitialTypingState('hello');

      expect(state.promptText).toBe('hello');
      expect(state.cursorPosition).toBe(0);
      expect(state.enteredChars).toEqual([]);
      expect(state.startTime).toBeNull();
      expect(state.errorCount).toBe(0);
      expect(state.status).toBe('idle');
    });

    it('starts a session and records its start time', () => {
      const state = startSession('hello');

      expect(state.status).toBe('running');
      expect(state.startTime).toBe(1000);
    });

    it('does not replace the original start time when resuming', () => {
      const started = startSession('hello');

      const paused = typingReducer(started, { type: 'PAUSE' });
      const resumed = typingReducer(paused, {
        type: 'START',
        timestamp: 5000,
      });

      expect(resumed.startTime).toBe(1000);
      expect(resumed.status).toBe('running');
    });
  });

  describe('KEY_PRESS', () => {
    it('records correct characters and advances the cursor', () => {
      const state = pressKeys(startSession('cat'), 'ca');

      expect(state.enteredChars).toEqual(['c', 'a']);
      expect(state.cursorPosition).toBe(2);
      expect(state.errorCount).toBe(0);
      expect(state.keyOutcomes.c.correct).toBe(1);
      expect(state.keyOutcomes.a.correct).toBe(1);
    });

    it('records incorrect characters and increments the error count', () => {
      const state = pressKeys(startSession('cat'), 'cx');

      expect(state.enteredChars).toEqual(['c', 'x']);
      expect(state.cursorPosition).toBe(2);
      expect(state.errorCount).toBe(1);
      expect(state.keyOutcomes.x.incorrect).toBe(1);
    });

    it('does not accept input before START', () => {
      const initial = createInitialTypingState('cat');

      const result = typingReducer(initial, {
        type: 'KEY_PRESS',
        key: 'c',
      });

      expect(result).toEqual(initial);
    });

    it('ignores input containing more than one character', () => {
      const state = startSession('cat');

      const result = typingReducer(state, {
        type: 'KEY_PRESS',
        key: 'cat',
      });

      expect(result).toEqual(state);
    });

    it('marks the session completed at the end of the prompt', () => {
      const state = pressKeys(startSession('cat'), 'cat');

      expect(state.cursorPosition).toBe(3);
      expect(state.status).toBe('completed');
    });

    it('does not accept more input after completion', () => {
      const completed = pressKeys(startSession('cat'), 'cat');

      const result = typingReducer(completed, {
        type: 'KEY_PRESS',
        key: 'x',
      });

      expect(result).toBe(completed);
    });
  });

  describe('BACKSPACE', () => {
    it('removes the last entered character', () => {
      const state = pressKeys(startSession('cat'), 'ca');

      const result = typingReducer(state, {
        type: 'BACKSPACE',
      });

      expect(result.enteredChars).toEqual(['c']);
      expect(result.cursorPosition).toBe(1);
    });

    it('tracks an incorrect character as corrected', () => {
      const state = pressKeys(startSession('cat'), 'cx');

      const result = typingReducer(state, {
        type: 'BACKSPACE',
      });

      expect(result.enteredChars).toEqual(['c']);
      expect(result.cursorPosition).toBe(1);
      expect(result.errorCount).toBe(1);
      expect(result.correctedKeystrokes).toBe(1);
      expect(result.keyOutcomes.x.corrected).toBe(1);
    });

    it('does not allow backspace before the start of the current word', () => {
      const state = pressKeys(startSession('cat'), 'c');

      const result = typingReducer(state, {
        type: 'BACKSPACE',
      });

      expect(result).toBe(state);
    });

    it('does not allow backspace across a word boundary', () => {
      const state = pressKeys(startSession('cat dog'), 'cat ');

      const result = typingReducer(state, {
        type: 'BACKSPACE',
      });

      expect(result).toBe(state);
      expect(result.enteredChars).toEqual(['c', 'a', 't', ' ']);
    });

    it('allows backspace within the current word', () => {
      const state = pressKeys(startSession('cat dog'), 'cat do');

      const result = typingReducer(state, {
        type: 'BACKSPACE',
      });

      expect(result.enteredChars).toEqual(['c', 'a', 't', ' ', 'd']);
      expect(result.cursorPosition).toBe(5);
    });
  });

  describe('PAUSE and RESET', () => {
    it('pauses a running session', () => {
      const state = startSession('cat');

      const result = typingReducer(state, {
        type: 'PAUSE',
      });

      expect(result.status).toBe('paused');
    });

    it('does not accept input while paused', () => {
      const started = startSession('cat');
      const paused = typingReducer(started, { type: 'PAUSE' });

      const result = typingReducer(paused, {
        type: 'KEY_PRESS',
        key: 'c',
      });

      expect(result).toBe(paused);
    });

    it('resets all session data but keeps the prompt', () => {
      const state = pressKeys(startSession('cat'), 'cx');

      const result = typingReducer(state, {
        type: 'RESET',
      });

      expect(result.promptText).toBe('cat');
      expect(result.cursorPosition).toBe(0);
      expect(result.enteredChars).toEqual([]);
      expect(result.startTime).toBeNull();
      expect(result.errorCount).toBe(0);
      expect(result.correctedKeystrokes).toBe(0);
      expect(result.keyOutcomes).toEqual({});
      expect(result.status).toBe('idle');
    });
  });

  describe('Immutability', () => {
    it('does not mutate the previous state when typing', () => {
      const state = startSession('cat');
      const originalChars = [...state.enteredChars];

      const result = typingReducer(state, {
        type: 'KEY_PRESS',
        key: 'c',
      });

      expect(state.enteredChars).toEqual(originalChars);
      expect(state.cursorPosition).toBe(0);
      expect(result.enteredChars).toEqual(['c']);
      expect(result).not.toBe(state);
    });
  });
});
