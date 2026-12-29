import { describe, expect, it, vi } from 'vitest';

import { createGameLoop, type GameLoopScheduler } from './gameLoop';

function createMockScheduler() {
  let nextHandle = 1;
  const callbacks = new Map<number, FrameRequestCallback>();

  const scheduler: GameLoopScheduler = {
    request: vi.fn((callback: FrameRequestCallback) => {
      const handle = nextHandle++;
      callbacks.set(handle, callback);
      return handle;
    }),
    cancel: vi.fn((handle: number) => {
      callbacks.delete(handle);
    }),
  };

  function tick(timestamp: number): void {
    const pending = [...callbacks.entries()];
    callbacks.clear();

    pending.forEach(([, callback]) => callback(timestamp));
  }

  return { scheduler, tick, callbacks };
}

describe('createGameLoop', () => {
  it('starts and schedules the first animation frame', () => {
    const { scheduler } = createMockScheduler();

    const loop = createGameLoop({
      onFrame: vi.fn(),
      scheduler,
      keyboardTarget: null,
    });

    loop.start();

    expect(loop.isRunning()).toBe(true);
    expect(loop.isPaused()).toBe(false);
    expect(scheduler.request).toHaveBeenCalledTimes(1);
  });

  it('calls the frame callback with delta and elapsed time', () => {
    const { scheduler, tick } = createMockScheduler();
    const onFrame = vi.fn();

    const loop = createGameLoop({
      onFrame,
      scheduler,
      keyboardTarget: null,
    });

    loop.start();

    tick(1000);
    tick(1016);
    tick(1032);

    expect(onFrame).toHaveBeenNthCalledWith(1, {
      deltaMs: 0,
      elapsedMs: 0,
    });

    expect(onFrame).toHaveBeenNthCalledWith(2, {
      deltaMs: 16,
      elapsedMs: 16,
    });

    expect(onFrame).toHaveBeenNthCalledWith(3, {
      deltaMs: 16,
      elapsedMs: 32,
    });
  });

  it('pauses the loop and does not process frames while paused', () => {
    const { scheduler, tick } = createMockScheduler();
    const onFrame = vi.fn();

    const loop = createGameLoop({
      onFrame,
      scheduler,
      keyboardTarget: null,
    });

    loop.start();
    tick(1000);
    tick(1016);

    loop.pause();

    expect(loop.isRunning()).toBe(false);
    expect(loop.isPaused()).toBe(true);
    expect(scheduler.cancel).toHaveBeenCalled();

    const callsBeforeResume = onFrame.mock.calls.length;

    loop.resume();
    tick(5000);

    expect(onFrame).toHaveBeenCalledTimes(callsBeforeResume + 1);
    expect(onFrame).toHaveBeenLastCalledWith({
      deltaMs: 0,
      elapsedMs: 16,
    });
  });

  it('resumes without counting paused time', () => {
    const { scheduler, tick } = createMockScheduler();
    const onFrame = vi.fn();

    const loop = createGameLoop({
      onFrame,
      scheduler,
      keyboardTarget: null,
    });

    loop.start();
    tick(1000);
    tick(1020);

    loop.pause();
    loop.resume();

    tick(9000);
    tick(9010);

    expect(onFrame).toHaveBeenLastCalledWith({
      deltaMs: 10,
      elapsedMs: 30,
    });
  });

  it('stops the loop, cancels the pending frame, and resets elapsed time', () => {
    const { scheduler, tick } = createMockScheduler();
    const onFrame = vi.fn();

    const loop = createGameLoop({
      onFrame,
      scheduler,
      keyboardTarget: null,
    });

    loop.start();
    tick(1000);
    tick(1025);

    expect(loop.getElapsedMs()).toBe(25);

    loop.stop();

    expect(loop.isRunning()).toBe(false);
    expect(loop.isPaused()).toBe(false);
    expect(loop.getElapsedMs()).toBe(0);
    expect(scheduler.cancel).toHaveBeenCalled();
  });

  it('does not create duplicate loops when start is called repeatedly', () => {
    const { scheduler } = createMockScheduler();

    const loop = createGameLoop({
      onFrame: vi.fn(),
      scheduler,
      keyboardTarget: null,
    });

    loop.start();
    loop.start();
    loop.start();

    expect(scheduler.request).toHaveBeenCalledTimes(1);
  });

  it('attaches and removes keyboard handlers with the loop lifecycle', () => {
    const { scheduler } = createMockScheduler();
    const target = new EventTarget();
    const onKeyDown = vi.fn();
    const onKeyUp = vi.fn();

    const loop = createGameLoop({
      onFrame: vi.fn(),
      onKeyDown,
      onKeyUp,
      scheduler,
      keyboardTarget: target as Window,
    });

    loop.start();

    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    target.dispatchEvent(new KeyboardEvent('keyup', { key: 'a' }));

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyUp).toHaveBeenCalledTimes(1);

    loop.pause();

    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'b' }));
    expect(onKeyDown).toHaveBeenCalledTimes(1);

    loop.resume();

    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'c' }));
    expect(onKeyDown).toHaveBeenCalledTimes(2);

    loop.stop();

    target.dispatchEvent(new KeyboardEvent('keyup', { key: 'd' }));
    expect(onKeyUp).toHaveBeenCalledTimes(1);
  });
});
