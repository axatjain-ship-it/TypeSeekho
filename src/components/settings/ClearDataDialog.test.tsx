import 'fake-indexeddb/auto';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { db } from '../../db';
import { DEFAULT_SETTINGS } from '../../db/dataManagement';
import { HomePage } from '../../pages/HomePage';
import { ClearDataDialog } from './ClearDataDialog';

describe('ClearDataDialog integration', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }

    await db.transaction(
      'rw',
      [
        db.lessonProgress,
        db.lessonAttempts,
        db.practiceSessions,
        db.gameSessions,
        db.typingTests,
        db.keyStats,
        db.achievements,
        db.settings,
      ],
      async () => {
        await Promise.all(db.tables.map((table) => table.clear()));
      },
    );
  });

  afterEach(async () => {
    await db.transaction(
      'rw',
      [
        db.lessonProgress,
        db.lessonAttempts,
        db.practiceSessions,
        db.gameSessions,
        db.typingTests,
        db.keyStats,
        db.achievements,
        db.settings,
      ],
      async () => {
        await Promise.all(db.tables.map((table) => table.clear()));
      },
    );
  });

  async function seedProgress() {
    await Promise.all([
      db.lessonProgress.put({
        lessonId: 'lesson-1',
        completed: true,
        bestAccuracy: 95,
        bestWpm: 40,
        stars: 3,
        updatedAt: Date.now(),
      }),

      db.lessonProgress.put({
        lessonId: 'lesson-2',
        completed: true,
        bestAccuracy: 96,
        bestWpm: 45,
        stars: 3,
        updatedAt: Date.now(),
      }),

      db.lessonAttempts.put({
        id: 'attempt-1',
        lessonId: 'lesson-1',
        wpm: 40,
        accuracy: 95,
        errorCount: 2,
        durationMs: 60000,
        createdAt: Date.now(),
      }),

      db.practiceSessions.put({
        id: 'practice-1',
        drillType: 'home-row',
        wpm: 35,
        accuracy: 92,
        durationMs: 30000,
        createdAt: Date.now(),
      }),

      db.gameSessions.put({
        id: 'game-1',
        gameType: 'catch-the-letter',
        score: 500,
        accuracy: 90,
        durationMs: 60000,
        createdAt: Date.now(),
      }),

      db.typingTests.put({
        id: 'test-1',
        durationSeconds: 60,
        wpm: 50,
        netWpm: 45,
        accuracy: 96,
        errorCount: 2,
        createdAt: Date.now(),
      }),

      db.keyStats.put({
        key: 'a',
        correctCount: 20,
        incorrectCount: 3,
        updatedAt: Date.now(),
      }),

      db.achievements.put({
        achievementId: 'FIRST_STEP',
        unlockedAt: Date.now(),
      }),

      db.settings.put({
        key: 'theme',
        value: 'dark',
      }),
    ]);
  }

  function renderSettingsAndDashboard() {
    return render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <ClearDataDialog />
                <HomePage />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    );
  }

  async function openResetDialog() {
    fireEvent.click(
      screen.getByRole('button', { name: /reset all progress/i }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Reset all progress?',
      }),
    ).toBeInTheDocument();
  }

  it('does not reset progress when the user cancels', async () => {
    await seedProgress();

    renderSettingsAndDashboard();

    await screen.findByRole('heading', {
      name: 'Left hand',
    });

    await openResetDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(await db.lessonProgress.count()).toBe(2);
    expect(await db.lessonAttempts.count()).toBe(1);
  });

  it('requires the exact DELETE confirmation before enabling reset', async () => {
    await seedProgress();

    renderSettingsAndDashboard();

    // Wait for the dashboard's initial database read to finish.
    await screen.findByRole('heading', {
      name: 'Left hand',
    });

    await openResetDialog();

    const resetButton = screen.getByRole('button', {
      name: /permanently reset/i,
    });

    expect(resetButton).toBeDisabled();

    const confirmationInput = screen.getByLabelText(/type DELETE to confirm/i);

    fireEvent.change(confirmationInput, {
      target: { value: 'delete' },
    });

    expect(resetButton).toBeDisabled();

    fireEvent.change(confirmationInput, {
      target: { value: 'DELETE' },
    });

    expect(resetButton).toBeEnabled();
  });

  it('clears learning data, restores default settings, and returns the dashboard to Lesson 1', async () => {
    await seedProgress();

    renderSettingsAndDashboard();

    // Before reset, Lesson 3 is the next lesson.
    expect(
      await screen.findByRole('heading', {
        name: 'Left hand',
      }),
    ).toBeInTheDocument();

    await openResetDialog();

    fireEvent.change(screen.getByLabelText(/type DELETE to confirm/i), {
      target: { value: 'DELETE' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: /permanently reset/i,
      }),
    );

    // Verify all learning-data tables are empty.
    await waitFor(async () => {
      expect(await db.lessonProgress.count()).toBe(0);
      expect(await db.lessonAttempts.count()).toBe(0);
      expect(await db.practiceSessions.count()).toBe(0);
      expect(await db.gameSessions.count()).toBe(0);
      expect(await db.typingTests.count()).toBe(0);
      expect(await db.keyStats.count()).toBe(0);
      expect(await db.achievements.count()).toBe(0);
    });

    // Settings are restored to their defaults.
    expect(await db.settings.toArray()).toEqual(
      expect.arrayContaining(DEFAULT_SETTINGS),
    );

    expect(await db.settings.count()).toBe(DEFAULT_SETTINGS.length);

    // Dashboard refreshes without requiring a browser reload.
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Meet the keyboard',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('0/10')).toBeInTheDocument();

    // The reset success notification is visible.
    expect(await screen.findByRole('status')).toHaveTextContent(
      /all progress has been reset/i,
    );
  });
});
