import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { db } from '../db';
import { isLessonUnlocked } from '../db/lessonRepo';
import { LessonDetailPage } from './LessonDetailPage';

describe('Lesson completion integration', () => {
  beforeEach(async () => {
    await db.transaction(
      'rw',
      db.lessonProgress,
      db.lessonAttempts,
      db.keyStats,
      async () => {
        await db.lessonProgress.clear();
        await db.lessonAttempts.clear();
        await db.keyStats.clear();

        await db.lessonProgress.put({
          lessonId: 'lesson-1',
          completed: true,
          bestAccuracy: 100,
          bestWpm: 20,
          stars: 3,
          updatedAt: Date.now(),
        });
      },
    );
  });

  afterEach(() => {
    cleanup();
  });

  it('saves passing Lesson 2, updates key statistics, and unlocks Lesson 3', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/learn/2']}>
        <Routes>
          <Route path="/learn" element={<h1>Curriculum Overview</h1>} />
          <Route path="/learn/:lessonId" element={<LessonDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    // Verify Lesson 2 has loaded.
    expect(
      await screen.findByRole('heading', { name: 'Home row' }),
    ).toBeInTheDocument();

    // Read the exact prompt currently displayed by the typing exercise.
    const promptCharacters = screen.getAllByTestId(/^typing-char-/);

    expect(promptCharacters.length).toBeGreaterThan(0);

    const displayedPrompt = promptCharacters
      .map((character) => character.getAttribute('data-expected') ?? '')
      .join('');

    expect(displayedPrompt.length).toBeGreaterThan(0);

    // Type the displayed prompt using realistic keyboard events.
    await user.keyboard(displayedPrompt);

    // Wait until lesson completion and persistence finish.
    const continueButton = await screen.findByRole(
      'button',
      {
        name: 'Continue to Next Lesson',
      },
      {
        timeout: 10000,
      },
    );

    // Verify the saved lesson attempt.
    const attempts = await db.lessonAttempts.toArray();

    expect(attempts).toHaveLength(1);
    expect(attempts[0].lessonId).toBe('lesson-2');
    expect(attempts[0].accuracy).toBe(100);

    // Verify Lesson 2 progress.
    const progress = await db.lessonProgress.get('lesson-2');

    expect(progress).toBeDefined();
    expect(progress?.completed).toBe(true);
    expect(progress?.bestAccuracy).toBe(100);
    expect(progress?.stars).toBe(3);

    // Verify cumulative key statistics were saved.
    const keyStats = await db.keyStats.toArray();

    expect(keyStats.length).toBeGreaterThan(0);

    // Verify Lesson 3 is unlocked.
    expect(await isLessonUnlocked('lesson-3')).toBe(true);

    // Continue directly to Lesson 3.
    await user.click(continueButton);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Left hand',
      }),
    ).toBeInTheDocument();
  });
});
