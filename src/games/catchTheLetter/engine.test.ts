import { describe, expect, it } from 'vitest';

import {
  createInitialCatchTheLetterState,
  getFallSpeed,
  getSpawnIntervalMs,
  handleCatchTheLetterKey,
  updateCatchTheLetter,
} from './engine';

describe('Catch the Letter engine', () => {
  it('creates a new game with three lives and initial state', () => {
    const state = createInitialCatchTheLetterState();

    expect(state.status).toBe('playing');
    expect(state.lives).toBe(3);
    expect(state.score).toBe(0);
    expect(state.streak).toBe(0);
    expect(state.errors).toBe(0);
    expect(state.letters).toHaveLength(0);
  });

  it('spawns letters after the configured interval', () => {
    const initialState = createInitialCatchTheLetterState({
      characters: ['a'],
      baseSpawnIntervalMs: 1000,
    });

    const beforeSpawn = updateCatchTheLetter(
      initialState,
      999,
      { characters: ['a'], baseSpawnIntervalMs: 1000 },
      { random: () => 0.5 },
    );

    expect(beforeSpawn.letters).toHaveLength(0);

    const afterSpawn = updateCatchTheLetter(
      beforeSpawn,
      1,
      { characters: ['a'], baseSpawnIntervalMs: 1000 },
      { random: () => 0.5 },
    );

    expect(afterSpawn.letters).toHaveLength(1);
    expect(afterSpawn.letters[0]).toMatchObject({
      id: 1,
      char: 'a',
      y: 0,
    });
  });

  it('moves falling letters according to delta time and speed', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      letters: [
        {
          id: 1,
          x: 0.5,
          y: 0.2,
          char: 'a',
          speed: 0.2,
        },
      ],
    };

    const updated = updateCatchTheLetter(state, 1000);

    expect(updated.letters[0].y).toBeCloseTo(0.4);
  });

  it('catches the lowest letter when the correct key is pressed', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      letters: [
        { id: 1, x: 0.3, y: 0.2, char: 'a', speed: 0.2 },
        { id: 2, x: 0.7, y: 0.6, char: 'b', speed: 0.2 },
      ],
    };

    const result = handleCatchTheLetterKey(state, 'B');

    expect(result.matched).toBe(true);
    expect(result.matchedLetter?.id).toBe(2);
    expect(result.state.letters).toHaveLength(1);
    expect(result.state.letters[0].id).toBe(1);
    expect(result.state.score).toBe(1);
    expect(result.state.streak).toBe(1);
    expect(result.state.keyOutcomes.b).toEqual({
      key: 'b',
      correct: 1,
      incorrect: 0,
    });
  });

  it('does not catch a higher letter when its key is pressed', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      letters: [
        { id: 1, x: 0.3, y: 0.2, char: 'a', speed: 0.2 },
        { id: 2, x: 0.7, y: 0.6, char: 'b', speed: 0.2 },
      ],
    };

    const result = handleCatchTheLetterKey(state, 'a');

    expect(result.matched).toBe(false);
    expect(result.state.letters).toHaveLength(2);
    expect(result.state.score).toBe(0);
    expect(result.state.streak).toBe(0);
    expect(result.state.errors).toBe(1);
  });

  it('records incorrect keys and breaks the streak after a wrong key', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      streak: 4,
      letters: [{ id: 1, x: 0.5, y: 0.4, char: 'a', speed: 0.2 }],
    };

    const result = handleCatchTheLetterKey(state, 'x');

    expect(result.matched).toBe(false);
    expect(result.state.streak).toBe(0);
    expect(result.state.errors).toBe(1);
    expect(result.state.keyOutcomes.x).toEqual({
      key: 'x',
      correct: 0,
      incorrect: 1,
    });
  });

  it('loses one life when a letter reaches the ground', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      letters: [{ id: 1, x: 0.5, y: 0.9, char: 'a', speed: 0.2 }],
    };

    const updated = updateCatchTheLetter(state, 500);

    expect(updated.lives).toBe(2);
    expect(updated.letters).toHaveLength(0);
    expect(updated.status).toBe('playing');
  });

  it('ends the game when all lives are lost', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      lives: 1,
      letters: [{ id: 1, x: 0.5, y: 0.9, char: 'a', speed: 0.2 }],
    };

    const updated = updateCatchTheLetter(state, 500);

    expect(updated.lives).toBe(0);
    expect(updated.status).toBe('gameOver');
    expect(updated.letters).toHaveLength(0);
  });

  it('does not update a game after game over', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      status: 'gameOver' as const,
      lives: 0,
    };

    const updated = updateCatchTheLetter(state, 1000);

    expect(updated).toBe(state);
  });

  it('increases difficulty as the level increases', () => {
    expect(getSpawnIntervalMs(2)).toBeLessThan(getSpawnIntervalMs(1));
    expect(getFallSpeed(2)).toBeGreaterThan(getFallSpeed(1));
  });

  it('advances the level after reaching the score threshold', () => {
    const state = {
      ...createInitialCatchTheLetterState(),
      score: 9,
      streak: 9,
      letters: [{ id: 1, x: 0.5, y: 0.5, char: 'a', speed: 0.2 }],
    };

    const result = handleCatchTheLetterKey(state, 'a');

    expect(result.state.score).toBe(10);
    expect(result.state.level).toBe(2);
    expect(result.state.streak).toBe(10);
    expect(result.state.bestStreak).toBe(10);
  });

  it('preserves remaining spawn time between updates', () => {
    const config = {
      characters: ['a'],
      baseSpawnIntervalMs: 1000,
    };

    const initial = createInitialCatchTheLetterState(config);
    const first = updateCatchTheLetter(initial, 400, config, {
      random: () => 0.5,
    });
    const second = updateCatchTheLetter(first, 400, config, {
      random: () => 0.5,
    });

    expect(second.letters).toHaveLength(0);
    expect(second.spawnAccumulatorMs).toBe(800);

    const third = updateCatchTheLetter(second, 200, config, {
      random: () => 0.5,
    });

    expect(third.letters).toHaveLength(1);
    expect(third.spawnAccumulatorMs).toBe(0);
  });
});
