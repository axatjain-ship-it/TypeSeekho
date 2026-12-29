import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAllKeyStats } from '../db/keyStatsRepo';
import { PracticePage } from './PracticePage';

vi.mock('../db/keyStatsRepo', () => ({
  getAllKeyStats: vi.fn(),
}));

describe('PracticePage', () => {
  beforeEach(() => {
    vi.mocked(getAllKeyStats).mockResolvedValue([]);
  });

  it('renders all eight practice drill cards', async () => {
    render(<PracticePage />);

    expect(
      await screen.findByRole('heading', { name: 'Home Row' }),
    ).toBeInTheDocument();

    const drillTitles = [
      'Home Row',
      'Top Row',
      'Bottom Row',
      'Number Row',
      'Left Hand',
      'Right Hand',
      'Common Words',
      'Full Sentences',
    ];

    drillTitles.forEach((title) => {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    });
  });

  it('renders all four practice categories', async () => {
    render(<PracticePage />);

    expect(
      await screen.findByRole('heading', { name: 'Row Drills' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Hand Drills' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Real Typing' }),
    ).toBeInTheDocument();
  });

  it('renders a Practice CTA for every drill', async () => {
    render(<PracticePage />);

    expect(
      await screen.findByRole('button', { name: 'Practice Home Row' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Top Row' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Bottom Row' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Number Row' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Left Hand' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Right Hand' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Common Words' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Full Sentences' }),
    ).toBeInTheDocument();
  });

  it('shows a friendly message when typing data is insufficient', async () => {
    render(<PracticePage />);

    expect(
      await screen.findByRole('heading', {
        name: 'Ready to discover your weak keys?',
      }),
    ).toBeInTheDocument();
  });

  it('displays a personalized weak-key recommendation when data is available', async () => {
    vi.mocked(getAllKeyStats).mockResolvedValue([
      {
        key: 'R',
        correctCount: 3,
        incorrectCount: 7,
        updatedAt: 100,
      },
      {
        key: 'F',
        correctCount: 9,
        incorrectCount: 1,
        updatedAt: 100,
      },
    ]);

    render(<PracticePage />);

    expect(
      await screen.findByRole('heading', {
        name: 'Improve your weakest keys',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('R · 30%')).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Practice Weak Keys' }),
    ).toBeInTheDocument();
  });

  it('shows an encouraging message when there are no weak keys', async () => {
    vi.mocked(getAllKeyStats).mockResolvedValue([
      {
        key: 'F',
        correctCount: 18,
        incorrectCount: 2,
        updatedAt: 100,
      },
    ]);

    render(<PracticePage />);

    expect(
      await screen.findByRole('heading', {
        name: 'Great work! Your tracked keys are looking strong.',
      }),
    ).toBeInTheDocument();
  });
});
