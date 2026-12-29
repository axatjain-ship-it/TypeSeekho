import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Achievement } from '../../types/db';
import { AchievementGallery } from './AchievementGallery';

const sampleAchievements: Achievement[] = [
  {
    achievementId: 'FIRST_STEP',
    unlockedAt: new Date('2026-12-20T10:00:00').getTime(),
  },
  {
    achievementId: 'SPEED_BRONZE',
    unlockedAt: new Date('2026-12-21T10:00:00').getTime(),
  },
];

describe('AchievementGallery', () => {
  it('renders all nine achievements', () => {
    render(<AchievementGallery data={sampleAchievements} />);

    expect(screen.getByText('First Step')).toBeInTheDocument();
    expect(screen.getByText('Home Row Hero')).toBeInTheDocument();
    expect(screen.getByText('Speed Bronze')).toBeInTheDocument();
    expect(screen.getByText('Speed Silver')).toBeInTheDocument();
    expect(screen.getByText('Speed Gold')).toBeInTheDocument();
    expect(screen.getByText('Accuracy Master')).toBeInTheDocument();
    expect(screen.getByText('Practice Warrior')).toBeInTheDocument();
    expect(screen.getByText('Rocket Pilot')).toBeInTheDocument();
    expect(screen.getByText('Dedicated Learner')).toBeInTheDocument();
  });

  it('renders unlocked achievements correctly', () => {
    render(<AchievementGallery data={sampleAchievements} />);

    expect(screen.getByTestId('achievement-FIRST_STEP')).toHaveAttribute(
      'aria-label',
      'Unlocked: First Step',
    );

    expect(screen.getByTestId('achievement-SPEED_BRONZE')).toHaveAttribute(
      'aria-label',
      'Unlocked: Speed Bronze',
    );

    expect(screen.getAllByText('Unlocked')).toHaveLength(2);
  });

  it('renders locked achievements with their requirements', () => {
    render(<AchievementGallery data={sampleAchievements} />);

    expect(screen.getByTestId('achievement-HOME_HERO')).toHaveAttribute(
      'aria-label',
      'Locked: Home Row Hero',
    );

    expect(screen.getByText('Complete Lesson 2.')).toBeInTheDocument();
    expect(screen.getByText('Reach 50 WPM.')).toBeInTheDocument();

    expect(screen.getAllByText('Locked')).toHaveLength(7);
  });

  it('displays the unlocked achievement count', () => {
    render(<AchievementGallery data={sampleAchievements} />);

    expect(
      screen.getByLabelText('2 of 9 achievements unlocked'),
    ).toBeInTheDocument();
  });

  it('displays unlock dates for unlocked achievements', () => {
    render(<AchievementGallery data={sampleAchievements} />);

    expect(screen.getAllByText(/Unlocked on/)).toHaveLength(2);
  });

  it('renders all achievements as locked when there is no data', () => {
    render(<AchievementGallery data={[]} />);

    expect(screen.getAllByText('Locked')).toHaveLength(9);
    expect(screen.getByText('0/9 Unlocked')).toBeInTheDocument();
  });
});
