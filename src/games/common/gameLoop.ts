export interface GameLoopFrame {
  /** Time since the previous frame, in milliseconds. */
  deltaMs: number;
  /** Total active game time, in milliseconds. */
  elapsedMs: number;
}

export interface GameLoopKeyboardHandlers {
  onKeyDown?: (event: KeyboardEvent) => void;
  onKeyUp?: (event: KeyboardEvent) => void;
}

export interface GameLoopScheduler {
  request: (callback: FrameRequestCallback) => number;
  cancel: (handle: number) => void;
}

export interface GameLoopOptions extends GameLoopKeyboardHandlers {
  onFrame: (frame: GameLoopFrame) => void;
  keyboardTarget?: Window | null;
  scheduler?: GameLoopScheduler;
}

export interface GameLoop {
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  isRunning: () => boolean;
  isPaused: () => boolean;
  getElapsedMs: () => number;
}

const browserScheduler: GameLoopScheduler = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
};

/**
 * Creates a reusable requestAnimationFrame game loop.
 *
 * Time values are expressed in milliseconds. The loop is independent
 * of React and can be shared by multiple games.
 */
export function createGameLoop(options: GameLoopOptions): GameLoop {
  const scheduler = options.scheduler ?? browserScheduler;

  const keyboardTarget =
    options.keyboardTarget === undefined
      ? typeof window !== 'undefined'
        ? window
        : null
      : options.keyboardTarget;

  let running = false;
  let paused = false;
  let frameHandle: number | null = null;
  let previousTimestamp: number | null = null;
  let elapsedMs = 0;
  let keyboardAttached = false;

  const handleKeyDown = (event: KeyboardEvent) => {
    options.onKeyDown?.(event);
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    options.onKeyUp?.(event);
  };

  function attachKeyboard(): void {
    if (keyboardAttached || !keyboardTarget) return;

    keyboardTarget.addEventListener('keydown', handleKeyDown);
    keyboardTarget.addEventListener('keyup', handleKeyUp);
    keyboardAttached = true;
  }

  function detachKeyboard(): void {
    if (!keyboardAttached || !keyboardTarget) return;

    keyboardTarget.removeEventListener('keydown', handleKeyDown);
    keyboardTarget.removeEventListener('keyup', handleKeyUp);
    keyboardAttached = false;
  }

  function scheduleNextFrame(): void {
    if (!running || paused || frameHandle !== null) return;

    frameHandle = scheduler.request(tick);
  }

  function tick(timestamp: number): void {
    frameHandle = null;

    if (!running || paused) return;

    const deltaMs =
      previousTimestamp === null
        ? 0
        : Math.max(0, timestamp - previousTimestamp);

    previousTimestamp = timestamp;
    elapsedMs += deltaMs;

    options.onFrame({ deltaMs, elapsedMs });

    scheduleNextFrame();
  }

  function cancelScheduledFrame(): void {
    if (frameHandle === null) return;

    scheduler.cancel(frameHandle);
    frameHandle = null;
  }

  function start(): void {
    if (running) return;

    running = true;
    paused = false;
    elapsedMs = 0;
    previousTimestamp = null;

    attachKeyboard();
    scheduleNextFrame();
  }

  function pause(): void {
    if (!running || paused) return;

    paused = true;
    previousTimestamp = null;

    cancelScheduledFrame();
    detachKeyboard();
  }

  function resume(): void {
    if (!running || !paused) return;

    paused = false;
    previousTimestamp = null;

    attachKeyboard();
    scheduleNextFrame();
  }

  function stop(): void {
    if (!running && !paused) return;

    running = false;
    paused = false;
    previousTimestamp = null;
    elapsedMs = 0;

    cancelScheduledFrame();
    detachKeyboard();
  }

  return {
    start,
    pause,
    resume,
    stop,
    isRunning: () => running && !paused,
    isPaused: () => paused,
    getElapsedMs: () => elapsedMs,
  };
}
