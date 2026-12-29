import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { WeakKeySummary } from '../../services/progressService';
import { WeakKeyMatrix } from './WeakKeyMatrix';
import { getAccuracyLevel, getWeakKeyColorClass } from './weakKeyUtils';

const sampleData: WeakKeySummary[] = [
  {
    key: 'A',
    correctCount: 95,
    incorrectCount: 5,
    totalAttempts: 100,
    accuracy: 95,
  },
  {
    key: 'S',
    correctCount: 85,
    incorrectCount: 15,
    totalAttempts: 100,
    accuracy: 85,
  },
  {
    key: 'D',
    correctCount: 70,
    incorrectCount: 30,
    totalAttempts: 100,
    accuracy: 70,
  },
];

describe('WeakKeyMatrix accuracy mapping', () => {
  it('maps accuracy above 90% to high', () => {
    expect(getAccuracyLevel(95, 100)).toBe('high');
    expect(getWeakKeyColorClass(95, 100)).toBe('weak-key-cell--high');
  });

  it('maps accuracy from 80% through 90% to medium', () => {
    expect(getAccuracyLevel(80, 100)).toBe('medium');
    expect(getAccuracyLevel(85, 100)).toBe('medium');
    expect(getAccuracyLevel(90, 100)).toBe('medium');

    expect(getWeakKeyColorClass(85, 100)).toBe('weak-key-cell--medium');
  });

  it('maps accuracy below 80% to weak', () => {
    expect(getAccuracyLevel(79.9, 100)).toBe('weak');
    expect(getAccuracyLevel(60, 100)).toBe('weak');

    expect(getWeakKeyColorClass(70, 100)).toBe('weak-key-cell--weak');
  });

  it('maps keys without attempts to neutral', () => {
    expect(getAccuracyLevel(0, 0)).toBe('neutral');
    expect(getAccuracyLevel(95, 0)).toBe('neutral');
    expect(getWeakKeyColorClass(95, 0)).toBe('weak-key-cell--neutral');
  });

  it('maps invalid accuracy to neutral', () => {
    expect(getAccuracyLevel(Number.NaN, 10)).toBe('neutral');
  });
});

describe('WeakKeyMatrix', () => {
  it('renders keyboard keys and their accuracy', () => {
    render(<WeakKeyMatrix data={sampleData} />);

    expect(
      screen.getByRole('heading', { name: 'Keyboard accuracy' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /A, 95.0% accuracy, 100 samples/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /S, 85.0% accuracy, 100 samples/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /D, 70.0% accuracy, 100 samples/i,
      }),
    ).toBeInTheDocument();
  });

  it('applies the correct color class to each key', () => {
    render(<WeakKeyMatrix data={sampleData} />);

    expect(screen.getByRole('button', { name: /A, 95.0%/ })).toHaveClass(
      'weak-key-cell--high',
    );

    expect(screen.getByRole('button', { name: /S, 85.0%/ })).toHaveClass(
      'weak-key-cell--medium',
    );

    expect(screen.getByRole('button', { name: /D, 70.0%/ })).toHaveClass(
      'weak-key-cell--weak',
    );
  });

  it('shows selected key details when a key is clicked', () => {
    render(<WeakKeyMatrix data={sampleData} />);

    fireEvent.click(screen.getByRole('button', { name: /A, 95.0%/ }));

    expect(screen.getByText('Selected key')).toBeInTheDocument();
    expect(screen.getByText('95.0%')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('shows a neutral state for keys without recorded attempts', () => {
    render(<WeakKeyMatrix data={sampleData} />);

    const keyButton = screen.getByRole('button', {
      name: /F, no recorded attempts/i,
    });

    expect(keyButton).toHaveClass('weak-key-cell--neutral');

    fireEvent.click(keyButton);

    expect(
      screen.getByText(/No recorded attempts for the F key yet/i),
    ).toBeInTheDocument();
  });

  it('renders an empty state when there is no key data', () => {
    render(<WeakKeyMatrix data={[]} />);

    expect(screen.getByText(/Complete typing sessions/i)).toBeInTheDocument();
  });

  it('supports a custom title', () => {
    render(
      <WeakKeyMatrix data={sampleData} title="Your keyboard performance" />,
    );

    expect(
      screen.getByRole('heading', {
        name: 'Your keyboard performance',
      }),
    ).toBeInTheDocument();
  });
});
