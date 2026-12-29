import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  FINGER_COLOR_TOKENS,
  type FingerAssignment,
} from '../../config/keyboardLayout';
import { FingerGuideLegend } from './FingerGuideLegend';

const fingers: FingerAssignment[] = [
  'Left Pinky',
  'Left Ring',
  'Left Middle',
  'Left Index',
  'Right Index',
  'Right Middle',
  'Right Ring',
  'Right Pinky',
];

describe('FingerGuideLegend', () => {
  it('renders the finger placement guide', () => {
    render(<FingerGuideLegend />);

    expect(
      screen.getByRole('heading', {
        name: 'Finger Placement Guide',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Left hand' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Right hand' }),
    ).toBeInTheDocument();
  });

  it('renders all eight finger names with matching color tokens', () => {
    const { container } = render(<FingerGuideLegend />);

    fingers.forEach((finger) => {
      const fingerItem = container.querySelector(`[data-finger="${finger}"]`);

      expect(fingerItem).not.toBeNull();

      expect(
        within(fingerItem as HTMLElement).getByText(finger),
      ).toBeInTheDocument();

      const colorSwatch = within(fingerItem as HTMLElement).getByTestId(
        `finger-color-${finger}`,
      );

      expect(colorSwatch).toHaveAttribute(
        'data-color-token',
        FINGER_COLOR_TOKENS[finger],
      );

      expect(colorSwatch).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('provides readable text descriptions alongside every color badge', () => {
    const { container } = render(<FingerGuideLegend />);

    fingers.forEach((finger) => {
      const fingerItem = container.querySelector(
        `[data-finger="${finger}"]`,
      ) as HTMLElement;

      const colorSwatch = within(fingerItem).getByTestId(
        `finger-color-${finger}`,
      );

      const textDescription = within(fingerItem).getByText(finger);

      expect(colorSwatch).toBeInTheDocument();
      expect(textDescription).toBeVisible();
      expect(textDescription).toHaveClass('text-slate-900');
    });
  });

  it('groups fingers under the correct hand', () => {
    render(<FingerGuideLegend />);

    const leftHand = screen.getByRole('heading', {
      name: 'Left hand',
    }).parentElement as HTMLElement;

    const rightHand = screen.getByRole('heading', {
      name: 'Right hand',
    }).parentElement as HTMLElement;

    expect(within(leftHand).getByText('Left Pinky')).toBeInTheDocument();

    expect(within(leftHand).getByText('Left Index')).toBeInTheDocument();

    expect(within(rightHand).getByText('Right Index')).toBeInTheDocument();

    expect(within(rightHand).getByText('Right Pinky')).toBeInTheDocument();
  });

  it('shows F and J as home-row anchor keys', () => {
    render(<FingerGuideLegend />);

    expect(
      screen.getByRole('group', {
        name: 'Home row anchor keys',
      }),
    ).toBeInTheDocument();

    expect(screen.getAllByText('Left Index')).toHaveLength(2);
    expect(screen.getAllByText('Right Index')).toHaveLength(2);

    expect(screen.getAllByText('Feel the raised bump')).toHaveLength(2);
  });

  it('explains how the physical bumps help locate the home row', () => {
    render(<FingerGuideLegend />);

    expect(
      screen.getByText(
        /physical bumps on F and J help you locate the home row/i,
      ),
    ).toBeInTheDocument();
  });
});
