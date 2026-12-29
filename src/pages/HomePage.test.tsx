import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { db } from '../db';
import { getProgressData } from '../services/progressService';
import { HomePage } from './HomePage';

vi.mock('../db', () => ({
  db: {
    lessonProgress: {
      toArray: vi.fn(),
    },
  },
}));

vi.mock('../services/progressService', () => ({
  getProgressData: vi.fn(),
}));

const mockedGetProgressData = vi.mocked(getProgressData);
const mockedLessonProgress = vi.mocked(db.lessonProgress.toArray);

function createProgressData() {
  return {
    summary: {
      totalLessonsCompleted: 0,
      totalTestsTaken: 0,
      bestWpm: 0,
      averageAccuracy: 0,
    },
    timeline: [],
    weakKeys: [],
    emptyState: {
      hasSessions: false,
      hasTests: false,
      hasLessonHistory: false,
      hasKeyStats: false,
      isEmpty: true,
    },
  };
}

function renderHomePage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetProgressData.mockResolvedValue(createProgressData());
  });

  afterEach(() => {
    cleanup();
  });

  it('shows the Start Learning action for a brand-new user', async () => {
    mockedLessonProgress.mockResolvedValue([]);

    renderHomePage();

    expect(
      await screen.findByRole('heading', {
        name: 'Meet the keyboard',
      }),
    ).toBeInTheDocument();

    const startLearningLink = screen.getByRole('link', {
      name: /start learning/i,
    });

    expect(startLearningLink).toHaveAttribute('href', '/learn/1');
    expect(screen.getByText('0/10')).toBeInTheDocument();

    const testsCard = screen.getByText('Tests taken').parentElement;

    expect(testsCard).not.toBeNull();
    expect(within(testsCard!).getByText('0')).toBeInTheDocument();
  });

  it('shows the Continue Lesson action for a returning user', async () => {
    mockedLessonProgress.mockResolvedValue([
      {
        lessonId: '1',
        completed: true,
        bestAccuracy: 95,
        bestWpm: 25,
        stars: 3,
        updatedAt: Date.now(),
      },
    ]);

    mockedGetProgressData.mockResolvedValue({
      ...createProgressData(),
      summary: {
        totalLessonsCompleted: 1,
        totalTestsTaken: 2,
        bestWpm: 25,
        averageAccuracy: 95,
      },
    });

    renderHomePage();

    expect(
      await screen.findByRole('heading', {
        name: 'Home row',
      }),
    ).toBeInTheDocument();

    const continueLink = await screen.findByRole('link', {
      name: /continue lesson/i,
    });

    expect(continueLink).toHaveAttribute('href', '/learn/2');
    expect(screen.getByText('1/10')).toBeInTheDocument();
    expect(screen.getByText('25.0')).toBeInTheDocument();

    const testsCard = screen.getByText('Tests taken').parentElement;

    expect(testsCard).not.toBeNull();
    expect(within(testsCard!).getByText('2')).toBeInTheDocument();
  });

  it('shows a practice action when all lessons are completed', async () => {
    mockedLessonProgress.mockResolvedValue(
      Array.from({ length: 10 }, (_, index) => ({
        lessonId: String(index + 1),
        completed: true,
        bestAccuracy: 95,
        bestWpm: 40,
        stars: 3,
        updatedAt: Date.now(),
      })),
    );

    renderHomePage();

    expect(
      await screen.findByText('Amazing work! You completed all 10 lessons.'),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: /continue practicing/i,
      }),
    ).toHaveAttribute('href', '/practice');

    expect(screen.getByText('10/10')).toBeInTheDocument();
  });
});
