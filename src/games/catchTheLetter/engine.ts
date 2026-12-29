export type CatchTheLetterStatus = 'playing' | 'gameOver';

export interface FallingLetter {
  id: number;
  x: number;
  y: number;
  char: string;
  /** Vertical movement speed in normalized screen units per second. */
  speed: number;
}

export interface CatchTheLetterKeyOutcome {
  key: string;
  correct: number;
  incorrect: number;
}

export interface CatchTheLetterConfig {
  /** Normalized ground position. Defaults to 1. */
  groundY?: number;
  /** Initial lives. Defaults to 3. */
  initialLives?: number;
  /** Starting spawn interval in milliseconds. Defaults to 1400. */
  baseSpawnIntervalMs?: number;
  /** Minimum spawn interval in milliseconds. Defaults to 450. */
  minSpawnIntervalMs?: number;
  /** How much the spawn interval decreases per level. Defaults to 100. */
  spawnIntervalDecreasePerLevelMs?: number;
  /** Starting falling speed. Defaults to 0.18 normalized units/second. */
  baseFallSpeed?: number;
  /** Speed added per level. Defaults to 0.025. */
  fallSpeedIncreasePerLevel?: number;
  /** Score required to advance one level. Defaults to 10. */
  pointsPerLevel?: number;
  /** Characters that can spawn. Defaults to lowercase English letters. */
  characters?: string[];
}

export interface CatchTheLetterState {
  status: CatchTheLetterStatus;
  letters: FallingLetter[];
  score: number;
  streak: number;
  bestStreak: number;
  lives: number;
  maxLives: number;
  errors: number;
  level: number;
  elapsedMs: number;
  spawnAccumulatorMs: number;
  nextLetterId: number;
  keyOutcomes: Record<string, CatchTheLetterKeyOutcome>;
}

export interface CatchTheLetterUpdateOptions {
  /** Optional random source, useful for deterministic tests. */
  random?: () => number;
}

export interface CatchTheLetterKeyResult {
  state: CatchTheLetterState;
  matched: boolean;
  matchedLetter?: FallingLetter;
}

const DEFAULT_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

const DEFAULT_CONFIG: Required<CatchTheLetterConfig> = {
  groundY: 1,
  initialLives: 3,
  baseSpawnIntervalMs: 1400,
  minSpawnIntervalMs: 450,
  spawnIntervalDecreasePerLevelMs: 100,
  baseFallSpeed: 0.18,
  fallSpeedIncreasePerLevel: 0.025,
  pointsPerLevel: 10,
  characters: DEFAULT_CHARACTERS,
};

function resolveConfig(
  config: CatchTheLetterConfig = {},
): Required<CatchTheLetterConfig> {
  return {
    ...DEFAULT_CONFIG,
    ...config,
    characters:
      config.characters && config.characters.length > 0
        ? config.characters.map((char) => char.toLowerCase())
        : DEFAULT_CHARACTERS,
  };
}

export function getSpawnIntervalMs(
  level: number,
  config: CatchTheLetterConfig = {},
): number {
  const settings = resolveConfig(config);
  const safeLevel = Math.max(1, Math.floor(level));

  return Math.max(
    settings.minSpawnIntervalMs,
    settings.baseSpawnIntervalMs -
      (safeLevel - 1) * settings.spawnIntervalDecreasePerLevelMs,
  );
}

export function getFallSpeed(
  level: number,
  config: CatchTheLetterConfig = {},
): number {
  const settings = resolveConfig(config);
  const safeLevel = Math.max(1, Math.floor(level));

  return (
    settings.baseFallSpeed +
    (safeLevel - 1) * settings.fallSpeedIncreasePerLevel
  );
}

export function createInitialCatchTheLetterState(
  config: CatchTheLetterConfig = {},
): CatchTheLetterState {
  const settings = resolveConfig(config);

  return {
    status: 'playing',
    letters: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    lives: settings.initialLives,
    maxLives: settings.initialLives,
    errors: 0,
    level: 1,
    elapsedMs: 0,
    spawnAccumulatorMs: 0,
    nextLetterId: 1,
    keyOutcomes: {},
  };
}

function recordKeyOutcome(
  state: CatchTheLetterState,
  key: string,
  outcome: 'correct' | 'incorrect',
): Record<string, CatchTheLetterKeyOutcome> {
  const normalizedKey = key.toLowerCase();
  const existing = state.keyOutcomes[normalizedKey] ?? {
    key: normalizedKey,
    correct: 0,
    incorrect: 0,
  };

  return {
    ...state.keyOutcomes,
    [normalizedKey]: {
      ...existing,
      [outcome]: existing[outcome] + 1,
    },
  };
}

function getLowestLetter(letters: FallingLetter[]): FallingLetter | undefined {
  return letters.reduce<FallingLetter | undefined>((lowest, current) => {
    if (!lowest || current.y > lowest.y) return current;
    return lowest;
  }, undefined);
}

/**
 * Advances falling letters, spawns new letters, and handles ground collisions.
 *
 * Coordinates are normalized: x and y are generally between 0 and 1.
 * deltaMs is expressed in milliseconds.
 */
export function updateCatchTheLetter(
  state: CatchTheLetterState,
  deltaMs: number,
  config: CatchTheLetterConfig = {},
  options: CatchTheLetterUpdateOptions = {},
): CatchTheLetterState {
  if (state.status === 'gameOver' || deltaMs <= 0) return state;

  const settings = resolveConfig(config);
  const random = options.random ?? Math.random;
  const safeDeltaMs = Math.max(0, deltaMs);
  const deltaSeconds = safeDeltaMs / 1000;

  const movedLetters = state.letters.map((letter) => ({
    ...letter,
    y: letter.y + letter.speed * deltaSeconds,
  }));

  const survivingLetters = movedLetters.filter(
    (letter) => letter.y < settings.groundY,
  );

  const missedLetters = movedLetters.length - survivingLetters.length;
  const lives = Math.max(0, state.lives - missedLetters);

  const elapsedMs = state.elapsedMs + safeDeltaMs;

  let nextState: CatchTheLetterState = {
    ...state,
    letters: survivingLetters,
    lives,
    errors: state.errors,
    elapsedMs,
    status: lives === 0 ? 'gameOver' : 'playing',
  };

  if (nextState.status === 'gameOver') {
    return nextState;
  }

  const spawnIntervalMs = getSpawnIntervalMs(state.level, settings);
  let spawnAccumulatorMs = state.spawnAccumulatorMs + safeDeltaMs;
  let nextLetterId = state.nextLetterId;
  const newLetters: FallingLetter[] = [];

  while (spawnAccumulatorMs >= spawnIntervalMs) {
    spawnAccumulatorMs -= spawnIntervalMs;

    const characters = settings.characters;
    const characterIndex = Math.min(
      characters.length - 1,
      Math.floor(random() * characters.length),
    );

    newLetters.push({
      id: nextLetterId,
      x: Math.min(0.95, Math.max(0.05, random())),
      y: 0,
      char: characters[characterIndex],
      speed: getFallSpeed(state.level, settings),
    });

    nextLetterId += 1;
  }

  nextState = {
    ...nextState,
    letters: [...nextState.letters, ...newLetters],
    spawnAccumulatorMs,
    nextLetterId,
  };

  return nextState;
}

/**
 * Handles a player key press.
 *
 * Only the lowest active letter can be caught. A wrong key breaks the
 * streak and records an incorrect outcome for the pressed key.
 */
export function handleCatchTheLetterKey(
  state: CatchTheLetterState,
  pressedKey: string,
  config: CatchTheLetterConfig = {},
): CatchTheLetterKeyResult {
  if (state.status === 'gameOver') {
    return { state, matched: false };
  }

  const key = pressedKey.toLowerCase();

  if (key.length !== 1 || !/^[a-z]$/.test(key)) {
    return { state, matched: false };
  }

  const lowestLetter = getLowestLetter(state.letters);

  if (!lowestLetter || lowestLetter.char !== key) {
    return {
      state: {
        ...state,
        streak: 0,
        errors: state.errors + 1,
        keyOutcomes: recordKeyOutcome(state, key, 'incorrect'),
      },
      matched: false,
    };
  }

  const score = state.score + 1;
  const streak = state.streak + 1;
  const settings = resolveConfig(config);
  const level = Math.floor(score / settings.pointsPerLevel) + 1;

  const nextState: CatchTheLetterState = {
    ...state,
    letters: state.letters.filter((letter) => letter.id !== lowestLetter.id),
    score,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    level,
    keyOutcomes: recordKeyOutcome(state, key, 'correct'),
  };

  return {
    state: nextState,
    matched: true,
    matchedLetter: lowestLetter,
  };
}
