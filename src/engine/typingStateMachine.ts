export interface KeyOutcome {
  correct: number;
  incorrect: number;
  corrected: number;
}

export type KeyOutcomesMap = Record<string, KeyOutcome>;

export type TypingStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TypingState {
  promptText: string;
  cursorPosition: number;
  enteredChars: string[];
  startTime: number | null;
  errorCount: number;
  correctedKeystrokes: number;
  keyOutcomes: KeyOutcomesMap;
  status: TypingStatus;
}

export type TypingAction =
  | { type: 'START'; timestamp: number }
  | { type: 'KEY_PRESS'; key: string }
  | { type: 'BACKSPACE' }
  | { type: 'PAUSE' }
  | { type: 'RESET' };

function createEmptyOutcomes(): KeyOutcomesMap {
  return {};
}

export function createInitialTypingState(promptText: string): TypingState {
  return {
    promptText,
    cursorPosition: 0,
    enteredChars: [],
    startTime: null,
    errorCount: 0,
    correctedKeystrokes: 0,
    keyOutcomes: createEmptyOutcomes(),
    status: 'idle',
  };
}

function updateKeyOutcome(
  outcomes: KeyOutcomesMap,
  key: string,
  type: keyof KeyOutcome,
): KeyOutcomesMap {
  const previous = outcomes[key] ?? {
    correct: 0,
    incorrect: 0,
    corrected: 0,
  };

  return {
    ...outcomes,
    [key]: {
      ...previous,
      [type]: previous[type] + 1,
    },
  };
}

/**
 * Returns the start position of the current word.
 * A backspace cannot delete the preceding word or its separator.
 */
function getCurrentWordStart(
  promptText: string,
  cursorPosition: number,
): number {
  const previousSpace = promptText.lastIndexOf(' ', cursorPosition - 1);

  return previousSpace + 1;
}

export function typingReducer(
  state: TypingState,
  action: TypingAction,
): TypingState {
  switch (action.type) {
    case 'START': {
      if (state.status === 'completed') {
        return state;
      }

      return {
        ...state,
        startTime: state.startTime ?? action.timestamp,
        status: 'running',
      };
    }

    case 'KEY_PRESS': {
      if (state.status !== 'running') {
        return state;
      }

      if (action.key.length !== 1) {
        return state;
      }

      if (state.cursorPosition >= state.promptText.length) {
        return state;
      }

      const expectedChar = state.promptText[state.cursorPosition];
      const isCorrect = action.key === expectedChar;

      const updatedOutcomes = updateKeyOutcome(
        state.keyOutcomes,
        action.key,
        isCorrect ? 'correct' : 'incorrect',
      );

      const nextCursorPosition = state.cursorPosition + 1;

      return {
        ...state,
        enteredChars: [...state.enteredChars, action.key],
        cursorPosition: nextCursorPosition,
        errorCount: state.errorCount + (isCorrect ? 0 : 1),
        keyOutcomes: updatedOutcomes,
        status:
          nextCursorPosition >= state.promptText.length
            ? 'completed'
            : 'running',
      };
    }

    case 'BACKSPACE': {
      if (state.status !== 'running') {
        return state;
      }

      const wordStart = getCurrentWordStart(
        state.promptText,
        state.cursorPosition,
      );

      // Protect the first character of the current word.
      if (state.cursorPosition <= wordStart + 1) {
        return state;
      }

      const removedIndex = state.cursorPosition - 1;
      const removedChar = state.enteredChars[removedIndex];

      if (removedChar === undefined) {
        return state;
      }

      const expectedChar = state.promptText[removedIndex];
      const wasIncorrect = removedChar !== expectedChar;

      return {
        ...state,
        enteredChars: state.enteredChars.slice(0, -1),
        cursorPosition: removedIndex,
        correctedKeystrokes: state.correctedKeystrokes + (wasIncorrect ? 1 : 0),
        keyOutcomes: wasIncorrect
          ? updateKeyOutcome(state.keyOutcomes, removedChar, 'corrected')
          : state.keyOutcomes,
        // Error count remains cumulative.
        status: 'running',
      };
    }

    case 'PAUSE': {
      if (state.status !== 'running') {
        return state;
      }

      return {
        ...state,
        status: 'paused',
      };
    }

    case 'RESET': {
      return createInitialTypingState(state.promptText);
    }

    default: {
      return state;
    }
  }
}
