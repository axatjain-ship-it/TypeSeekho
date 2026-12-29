import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAllLessonsProgress } from '../db/lessonRepo';
import type { LessonProgress } from '../types/db';
import { LearnPage } from './LearnPage';

vi.mock('../db/lessonRepo', () => ({
  getAllLessonsProgress: vi.fn(),
}));

const mockedGetProgress = vi.mocked(getAllLessonsProgress);

function renderLearnPage() {
  return render(
    <MemoryRouter initialEntries={['/learn']}>
      <LearnPage />
    </MemoryRouter>,
  );
}

function createProgress(lessonId: number, stars = 0): LessonProgress {
  return {
    lessonId: `lesson-${lessonId}`,
    completed: true,
    bestAccuracy: 95,
    bestWpm: 30,
    stars,
    updatedAt: Date.now(),
  };
}

describe('LearnPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all 10 curriculum lessons', async () => {
    mockedGetProgress.mockResolvedValue([]);

    renderLearnPage();

    expect(
      await screen.findByRole('heading', { name: 'Your typing journey' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Meet the keyboard' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Real sentences' }),
    ).toBeInTheDocument();
  });

  it('allows only the first lesson when no lessons are completed', async () => {
    mockedGetProgress.mockResolvedValue([]);

    renderLearnPage();

    expect(
      await screen.findByRole('link', { name: 'Start Meet the keyboard' }),
    ).toHaveAttribute('href', '/learn/1');

    expect(screen.getByLabelText('Home row, locked')).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    expect(
      screen.queryByRole('link', { name: 'Start Home row' }),
    ).not.toBeInTheDocument();
  });

  it('unlocks the next lesson after completing the previous lesson', async () => {
    mockedGetProgress.mockResolvedValue([createProgress(1, 3)]);

    renderLearnPage();

    expect(
      await screen.findByRole('link', { name: 'Start Home row' }),
    ).toHaveAttribute('href', '/learn/2');

    expect(screen.getByLabelText('Left hand, locked')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('displays saved stars for completed lessons', async () => {
    mockedGetProgress.mockResolvedValue([createProgress(1, 3)]);

    renderLearnPage();

    await waitFor(() => {
      expect(screen.getByLabelText('3 out of 3 stars')).toBeInTheDocument();
    });

    expect(
      screen.getByRole('link', { name: 'Practice Meet the keyboard' }),
    ).toHaveAttribute('href', '/learn/1');
  });

  it('does not make locked lessons navigable', async () => {
    mockedGetProgress.mockResolvedValue([]);

    renderLearnPage();

    await screen.findByRole('link', { name: 'Start Meet the keyboard' });

    expect(
      screen.queryByRole('link', { name: /Home row/ }),
    ).not.toBeInTheDocument();

    expect(screen.getByLabelText('Home row, locked')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
