export type RocketTypingStatus = 'playing' | 'completed' | 'failed';
export type RocketTypingStage = 1 | 2 | 3 | 4;

export interface RocketTypingKeyOutcome {
  key: string;
  correct: number;
  incorrect: number;
}

export interface RocketTypingConfig {
  stageDurationMs?: number;
  wordsPerStage?: number;
  baseThrust?: number;
  descentRatePerSecond?: number;
  flightGracePeriodMs?: number;
  maxMultiplier?: number;
  streakStep?: number;
  multiplierStep?: number;
  words?: Partial<Record<RocketTypingStage, string[]>>;
}

export interface RocketTypingState {
  status: RocketTypingStatus;
  stage: RocketTypingStage;
  stageElapsedMs: number;
  stageTimeRemainingMs: number;
  targetWord: string;
  typedText: string;
  wordIndex: number;
  score: number;
  wordsCompleted: number;
  wordsCompletedThisStage: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  altitude: number;
  totalElapsedMs: number;
  lastSuccessfulWordAtMs: number;
  errors: number;
  keyOutcomes: Record<string, RocketTypingKeyOutcome>;
  config: RocketTypingConfig;
}

export interface RocketTypingKeyResult {
  state: RocketTypingState;
  accepted: boolean;
  wordCompleted: boolean;
  stageAdvanced: boolean;
}

const DEFAULT_WORDS: Record<RocketTypingStage, string[]> = {
  1: [
    'sad',
    'dad',
    'add',
    'ask',
    'all',
    'fall',
    'flask',
    'lass',
    'salad',
    'adds',
  ],
  2: [
    'the',
    'there',
    'these',
    'their',
    'read',
    'tree',
    'dear',
    'great',
    'start',
    'learn',
  ],
  3: [
    'type',
    'write',
    'quick',
    'brown',
    'jump',
    'zero',
    'zone',
    'zebra',
    'skill',
    'power',
  ],
  4: [
    'keyboard',
    'accuracy',
    'practice',
    'typing',
    'journey',
    'challenge',
    'computer',
    'learning',
    'strength',
    'velocity',
  ],
};

const DEFAULT_CONFIG = {
  stageDurationMs: 30_000,
  wordsPerStage: 5,
  baseThrust: 5,
  descentRatePerSecond: 1,
  flightGracePeriodMs: 2_000,
  maxMultiplier: 2.5,
  streakStep: 5,
  multiplierStep: 0.5,
};

function resolveConfig(config: RocketTypingConfig = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...config,
    words: {
      ...DEFAULT_WORDS,
      ...config.words,
    },
  };
}

function getEffectiveConfig(
  state: RocketTypingState,
  override: RocketTypingConfig = {},
): RocketTypingConfig {
  return {
    ...state.config,
    ...override,
    words: {
      ...state.config.words,
      ...override.words,
    },
  };
}

function getStageWords(
  stage: RocketTypingStage,
  config: RocketTypingConfig = {},
): string[] {
  const words = resolveConfig(config).words[stage];

  return words
    .map((word) => word.trim().toLowerCase())
    .filter((word) => /^[a-z]+$/.test(word));
}

function getNextTargetWord(
  stage: RocketTypingStage,
  wordIndex: number,
  config: RocketTypingConfig = {},
): string {
  const words = getStageWords(stage, config);

  if (words.length === 0) {
    return '';
  }

  return words[wordIndex % words.length] ?? '';
}

export function getRocketTypingMultiplier(
  streak: number,
  config: RocketTypingConfig = {},
): number {
  const settings = resolveConfig(config);
  const safeStreak = Math.max(0, Math.floor(streak));

  const steps = Math.floor(safeStreak / settings.streakStep);

  return Math.min(settings.maxMultiplier, 1 + steps * settings.multiplierStep);
}

function recordKeyOutcome(
  state: RocketTypingState,
  key: string,
  outcome: 'correct' | 'incorrect',
): Record<string, RocketTypingKeyOutcome> {
  const existing = state.keyOutcomes[key] ?? {
    key,
    correct: 0,
    incorrect: 0,
  };

  return {
    ...state.keyOutcomes,
    [key]: {
      ...existing,
      [outcome]: existing[outcome] + 1,
    },
  };
}

export function createInitialRocketTypingState(
  config: RocketTypingConfig = {},
): RocketTypingState {
  const settings = resolveConfig(config);

  const savedConfig: RocketTypingConfig = {
    ...config,
    ...(config.words ? { words: { ...config.words } } : {}),
  };

  return {
    status: 'playing',
    stage: 1,
    stageElapsedMs: 0,
    stageTimeRemainingMs: settings.stageDurationMs,

    targetWord: getNextTargetWord(1, 0, config),
    typedText: '',
    wordIndex: 0,

    score: 0,
    wordsCompleted: 0,
    wordsCompletedThisStage: 0,

    streak: 0,
    bestStreak: 0,
    multiplier: 1,

    altitude: 0,
    totalElapsedMs: 0,
    lastSuccessfulWordAtMs: 0,

    errors: 0,
    keyOutcomes: {},

    config: savedConfig,
  };
}

export function updateRocketTyping(
  state: RocketTypingState,
  deltaMs: number,
  config: RocketTypingConfig = {},
): RocketTypingState {
  if (state.status !== 'playing' || deltaMs <= 0) {
    return state;
  }

  const effectiveConfig = getEffectiveConfig(state, config);
  const settings = resolveConfig(effectiveConfig);

  const safeDeltaMs = Math.max(0, deltaMs);
  const previousElapsedMs = state.totalElapsedMs;
  const totalElapsedMs = previousElapsedMs + safeDeltaMs;

  const stageTimeRemainingMs = Math.max(
    0,
    state.stageTimeRemainingMs - safeDeltaMs,
  );

  const previousBeyondGrace = Math.max(
    0,
    previousElapsedMs -
      state.lastSuccessfulWordAtMs -
      settings.flightGracePeriodMs,
  );

  const currentBeyondGrace = Math.max(
    0,
    totalElapsedMs -
      state.lastSuccessfulWordAtMs -
      settings.flightGracePeriodMs,
  );

  const descentMs = currentBeyondGrace - previousBeyondGrace;

  const altitudeLoss = (descentMs / 1000) * settings.descentRatePerSecond;

  return {
    ...state,
    config: effectiveConfig,
    status: stageTimeRemainingMs === 0 ? 'failed' : 'playing',
    stageElapsedMs: state.stageElapsedMs + safeDeltaMs,
    stageTimeRemainingMs,
    totalElapsedMs,
    altitude: Math.max(0, state.altitude - altitudeLoss),
  };
}

function completeWord(
  state: RocketTypingState,
  config: RocketTypingConfig,
): RocketTypingKeyResult {
  const settings = resolveConfig(config);

  if (state.typedText !== state.targetWord || state.targetWord.length === 0) {
    return {
      state: {
        ...state,
        config,
        typedText: '',
        streak: 0,
        multiplier: 1,
      },
      accepted: true,
      wordCompleted: false,
      stageAdvanced: false,
    };
  }

  const nextStreak = state.streak + 1;
  const nextMultiplier = getRocketTypingMultiplier(nextStreak, config);

  const nextWordsCompletedThisStage = state.wordsCompletedThisStage + 1;

  const nextWordsCompleted = state.wordsCompleted + 1;

  const altitudeGain = settings.baseThrust * nextMultiplier;

  const nextScore = state.score + Math.round(10 * nextMultiplier);

  const commonUpdates = {
    config,
    typedText: '',
    score: nextScore,
    wordsCompleted: nextWordsCompleted,
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
    multiplier: nextMultiplier,
    altitude: state.altitude + altitudeGain,
    lastSuccessfulWordAtMs: state.totalElapsedMs,
    keyOutcomes: recordKeyOutcome(state, ' ', 'correct'),
  };

  const shouldAdvance = nextWordsCompletedThisStage >= settings.wordsPerStage;

  if (shouldAdvance && state.stage === 4) {
    return {
      state: {
        ...state,
        ...commonUpdates,
        status: 'completed',
        wordsCompletedThisStage: nextWordsCompletedThisStage,
      },
      accepted: true,
      wordCompleted: true,
      stageAdvanced: false,
    };
  }

  if (shouldAdvance) {
    const nextStage = (state.stage + 1) as RocketTypingStage;

    return {
      state: {
        ...state,
        ...commonUpdates,
        stage: nextStage,
        stageElapsedMs: 0,
        stageTimeRemainingMs: settings.stageDurationMs,
        targetWord: getNextTargetWord(nextStage, 0, config),
        wordIndex: 0,
        wordsCompletedThisStage: 0,
      },
      accepted: true,
      wordCompleted: true,
      stageAdvanced: true,
    };
  }

  const nextWordIndex = state.wordIndex + 1;

  return {
    state: {
      ...state,
      ...commonUpdates,
      targetWord: getNextTargetWord(state.stage, nextWordIndex, config),
      wordIndex: nextWordIndex,
      wordsCompletedThisStage: nextWordsCompletedThisStage,
    },
    accepted: true,
    wordCompleted: true,
    stageAdvanced: false,
  };
}

export function handleRocketTypingKey(
  state: RocketTypingState,
  pressedKey: string,
  config: RocketTypingConfig = {},
): RocketTypingKeyResult {
  const unchangedResult: RocketTypingKeyResult = {
    state,
    accepted: false,
    wordCompleted: false,
    stageAdvanced: false,
  };

  if (state.status !== 'playing') {
    return unchangedResult;
  }

  const effectiveConfig = getEffectiveConfig(state, config);

  if (pressedKey.toLowerCase() === 'backspace') {
    if (!state.typedText) {
      return unchangedResult;
    }

    return {
      state: {
        ...state,
        config: effectiveConfig,
        typedText: state.typedText.slice(0, -1),
      },
      accepted: true,
      wordCompleted: false,
      stageAdvanced: false,
    };
  }

  if (pressedKey === ' ') {
    return completeWord(state, effectiveConfig);
  }

  const key = pressedKey.toLowerCase();

  if (key.length !== 1 || !/^[a-z]$/.test(key)) {
    return unchangedResult;
  }

  const expectedKey = state.targetWord[state.typedText.length];
  const isCorrect = key === expectedKey;

  return {
    state: {
      ...state,
      config: effectiveConfig,
      typedText: state.typedText + key,
      errors: state.errors + (isCorrect ? 0 : 1),
      streak: isCorrect ? state.streak : 0,
      multiplier: isCorrect
        ? state.multiplier
        : getRocketTypingMultiplier(0, effectiveConfig),
      keyOutcomes: recordKeyOutcome(
        state,
        key,
        isCorrect ? 'correct' : 'incorrect',
      ),
    },
    accepted: true,
    wordCompleted: false,
    stageAdvanced: false,
  };
}
