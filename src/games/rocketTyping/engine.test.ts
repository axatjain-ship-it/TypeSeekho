import { describe, expect, it } from 'vitest';

import {
  createInitialRocketTypingState,
  getRocketTypingMultiplier,
  handleRocketTypingKey,
  updateRocketTyping,
} from './engine';

describe('Rocket Typing Engine', () => {
  describe('initial state', () => {
    it('starts at Stage 1 with a valid home-row word', () => {
      const state = createInitialRocketTypingState();

      expect(state.status).toBe('playing');
      expect(state.stage).toBe(1);
      expect(state.stageTimeRemainingMs).toBe(30_000);
      expect(state.targetWord).toMatch(/^[asdfjkl]+$/);
    });
  });

  describe('streak multiplier', () => {
    it('calculates the multiplier correctly', () => {
      expect(getRocketTypingMultiplier(0)).toBe(1);
      expect(getRocketTypingMultiplier(4)).toBe(1);
      expect(getRocketTypingMultiplier(5)).toBe(1.5);
      expect(getRocketTypingMultiplier(10)).toBe(2);
      expect(getRocketTypingMultiplier(15)).toBe(2.5);
      expect(getRocketTypingMultiplier(25)).toBe(2.5);
    });
  });

  describe('word completion', () => {
    it('completes a correctly typed word', () => {
      let state = createInitialRocketTypingState();

      for (const char of state.targetWord) {
        state = handleRocketTypingKey(state, char).state;
      }

      const result = handleRocketTypingKey(state, ' ');

      expect(result.wordCompleted).toBe(true);
      expect(result.state.wordsCompleted).toBe(1);
      expect(result.state.score).toBe(10);
      expect(result.state.altitude).toBe(5);
    });

    it('resets the streak after an incorrect character', () => {
      let state = createInitialRocketTypingState();

      state = {
        ...state,
        streak: 5,
        multiplier: 1.5,
      };

      const expected = state.targetWord[0];
      const wrongKey = expected === 'a' ? 's' : 'a';

      const result = handleRocketTypingKey(state, wrongKey);

      expect(result.state.errors).toBe(1);
      expect(result.state.streak).toBe(0);
      expect(result.state.multiplier).toBe(1);
    });

    it('supports backspace', () => {
      let state = createInitialRocketTypingState();

      state = handleRocketTypingKey(state, state.targetWord[0]).state;

      const result = handleRocketTypingKey(state, 'Backspace');

      expect(result.state.typedText).toBe('');
    });
  });

  describe('stage progression', () => {
    it('advances to Stage 2 after completing the required words', () => {
      let state = createInitialRocketTypingState({
        wordsPerStage: 2,
      });

      for (let i = 0; i < 2; i += 1) {
        for (const char of state.targetWord) {
          state = handleRocketTypingKey(state, char).state;
        }

        const result = handleRocketTypingKey(state, ' ');
        state = result.state;

        if (i === 1) {
          expect(result.stageAdvanced).toBe(true);
        }
      }

      expect(state.stage).toBe(2);
      expect(state.wordsCompletedThisStage).toBe(0);
      expect(state.stageTimeRemainingMs).toBe(30_000);
      expect(state.targetWord).toMatch(/^[asdfghjklqwertyuiop]+$/);
    });

    it('does not advance when the submitted word is incorrect', () => {
      const state = createInitialRocketTypingState();

      const result = handleRocketTypingKey(state, ' ');

      expect(result.wordCompleted).toBe(false);
      expect(result.state.stage).toBe(1);
      expect(result.state.wordsCompleted).toBe(0);
    });

    it('completes the game after Stage 4 word goal', () => {
      let state = createInitialRocketTypingState({
        wordsPerStage: 1,
      });

      for (let stage = 1; stage <= 4; stage += 1) {
        state = {
          ...state,
          stage: stage as 1 | 2 | 3 | 4,
          targetWord:
            stage === 1
              ? 'sad'
              : stage === 2
                ? 'the'
                : stage === 3
                  ? 'type'
                  : 'typing',
          wordsCompletedThisStage: 0,
        };

        for (const char of state.targetWord) {
          state = handleRocketTypingKey(state, char).state;
        }

        state = handleRocketTypingKey(state, ' ').state;
      }

      expect(state.status).toBe('completed');
    });
  });

  describe('timer and flight', () => {
    it('reduces the stage timer', () => {
      const state = createInitialRocketTypingState();

      const nextState = updateRocketTyping(state, 5_000);

      expect(nextState.stageTimeRemainingMs).toBe(25_000);
      expect(nextState.totalElapsedMs).toBe(5_000);
    });

    it('fails when the stage timer expires', () => {
      const state = createInitialRocketTypingState();

      const nextState = updateRocketTyping(state, 30_000);

      expect(nextState.status).toBe('failed');
      expect(nextState.stageTimeRemainingMs).toBe(0);
    });

    it('reduces altitude after the flight grace period', () => {
      const state = {
        ...createInitialRocketTypingState(),
        altitude: 20,
      };

      const nextState = updateRocketTyping(state, 5_000);

      expect(nextState.altitude).toBe(17);
    });
  });
});
