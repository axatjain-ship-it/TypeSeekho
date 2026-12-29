import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { KEYBOARD_LAYOUT } from '../../config/keyboardLayout';
import { KeyComponent } from './KeyComponent';

const keyF = KEYBOARD_LAYOUT.find((row) => row.id === 'home')!.keys.find(
  (key) => key.code === 'KeyF',
)!;

describe('KeyComponent', () => {
  it('renders a key in the default state', () => {
    render(<KeyComponent keyboardKey={keyF} />);

    const key = screen.getByRole('img', {
      name: /key f, press with left index finger, default key/i,
    });

    expect(key).toBeInTheDocument();
    expect(key).toHaveAttribute('data-state', 'default');
    expect(key).toHaveClass('key-component--default');
  });

  it('renders the target state', () => {
    render(<KeyComponent keyboardKey={keyF} state="target" />);

    const key = screen.getByRole('img');

    expect(key).toHaveAttribute('data-state', 'target');
    expect(key).toHaveClass('key-component--target');
    expect(key).toHaveAttribute(
      'aria-label',
      expect.stringContaining('target key'),
    );
  });

  it('renders the correctly pressed state', () => {
    render(<KeyComponent keyboardKey={keyF} state="correct" />);

    const key = screen.getByRole('img');

    expect(key).toHaveAttribute('data-state', 'correct');
    expect(key).toHaveClass('key-component--correct');
    expect(key).toHaveAttribute(
      'aria-label',
      expect.stringContaining('correctly pressed'),
    );
  });

  it('renders the incorrectly pressed state', () => {
    render(<KeyComponent keyboardKey={keyF} state="incorrect" />);

    const key = screen.getByRole('img');

    expect(key).toHaveAttribute('data-state', 'incorrect');
    expect(key).toHaveClass('key-component--incorrect');
    expect(key).toHaveAttribute(
      'aria-label',
      expect.stringContaining('incorrectly pressed'),
    );
  });

  it('highlights the assigned finger', () => {
    render(<KeyComponent keyboardKey={keyF} fingerHighlighted />);

    const key = screen.getByRole('img');

    expect(key).toHaveClass('key-component--finger-highlighted');
    expect(key).toHaveAttribute('data-finger', 'Left Index');
    expect(key).toHaveAttribute('data-finger-highlighted', 'true');
    expect(key).toHaveAttribute(
      'aria-label',
      expect.stringContaining('finger highlighted'),
    );
  });

  it('renders a disabled key with accessible labeling', () => {
    render(<KeyComponent keyboardKey={keyF} state="target" disabled />);

    const key = screen.getByRole('img');

    expect(key).toHaveAttribute('data-state', 'disabled');
    expect(key).toHaveAttribute('aria-disabled', 'true');
    expect(key).toHaveClass('key-component--disabled');
    expect(key).toHaveAttribute(
      'aria-label',
      expect.stringContaining('disabled, not part of the current drill'),
    );
  });

  it('displays the Shift label when requested', () => {
    const digitOne = KEYBOARD_LAYOUT.find(
      (row) => row.id === 'number',
    )!.keys.find((key) => key.code === 'Digit1')!;

    render(<KeyComponent keyboardKey={digitOne} showShiftLabel />);

    expect(screen.getByText('!')).toBeInTheDocument();
  });

  it('supports the space bar and thumb labeling', () => {
    const spaceKey = KEYBOARD_LAYOUT.find((row) => row.id === 'space')!.keys[0];

    render(<KeyComponent keyboardKey={spaceKey} />);

    expect(
      screen.getByRole('img', {
        name: /space, press with thumb/i,
      }),
    ).toBeInTheDocument();
  });
});
