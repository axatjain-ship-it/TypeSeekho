import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RocketTypingPage } from './RocketTypingPage';

const mocks = vi.hoisted(() => ({
  onFrame: null as
    null | ((frame: { deltaMs: number; elapsedMs: number }) => void),
  addSession: vi.fn(),
  recordKeyOutcomes: vi.fn(),
}));

vi.mock('../../games/common/gameLoop', () => ({
  createGameLoop: vi.fn((options) => {
    mocks.onFrame = options.onFrame;
    return { start: vi.fn(), stop: vi.fn(), pause: vi.fn(), resume: vi.fn() };
  }),
}));

vi.mock('../../db', () => ({
  db: { gameSessions: { add: mocks.addSession } },
}));

vi.mock('../../db/keyStatsRepo', () => ({
  recordKeyOutcomes: mocks.recordKeyOutcomes,
}));

function getTargetLetter(container: HTMLElement): string {
  const target = container.querySelector('.rocket-target-letter');
  if (!target?.textContent)
    throw new Error('Current target letter is not rendered.');
  return target.textContent.trim().toLowerCase();
}

function hitCurrentTarget(container: HTMLElement) {
  const target = getTargetLetter(container);
  act(() => fireEvent.keyDown(window, { key: target }));

  // The rocket flight animation pauses the game loop for 560ms.
  expect(container.querySelector('.rocket-scene.is-launching')).not.toBeNull();
  act(() => vi.advanceTimersByTime(560));
  return target;
}

describe('RocketTypingPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mocks.onFrame = null;
    mocks.addSession.mockResolvedValue(undefined);
    mocks.recordKeyOutcomes.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('animates the rocket for each correct letter, advances stages, and saves a failed mission', async () => {
    const { container } = render(<RocketTypingPage />);

    expect(screen.getByRole('heading', { name: 'Rocket Typing' })).toBeTruthy();
    expect(screen.getByLabelText('Rocket flight display')).toBeTruthy();
    expect(screen.getByLabelText('On-screen keyboard')).toBeTruthy();

    const startingRocket = container.querySelector('.rocket-ship-image');
    expect(startingRocket).not.toBeNull();

    // Complete the ten single-letter targets in Stage 1.
    expect(getTargetLetter(container)).toBe('a');
    for (let index = 0; index < 10; index += 1) hitCurrentTarget(container);

    expect(screen.getByText('Top row')).toBeTruthy();
    expect(screen.getByText(/STAGE\s*2/)).toBeTruthy();
    expect(container.querySelector('.rocket-ship-image')).toBe(startingRocket);

    // Expire the Stage 2 timer and verify the debrief and local persistence.
    act(() => {
      mocks.onFrame?.({ deltaMs: 45_000, elapsedMs: 45_000 });
    });

    expect(
      screen.getByRole('region', { name: 'Mission debrief' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: /Launch again/i })).toBeTruthy();

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mocks.addSession).toHaveBeenCalledTimes(1);
    expect(mocks.addSession).toHaveBeenCalledWith(
      expect.objectContaining({ gameType: 'rocket-typing', stageReached: 2 }),
    );
    expect(mocks.recordKeyOutcomes).toHaveBeenCalledTimes(1);
  });
});
