import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { VirtualKeyboard } from './VirtualKeyboard';

describe('VirtualKeyboard', () => {
  it('renders all five keyboard rows', () => {
    render(<VirtualKeyboard />);

    expect(
      screen.getByRole('region', {
        name: 'Virtual QWERTY keyboard',
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Number row')).toBeInTheDocument();
    expect(screen.getByLabelText('Top row')).toBeInTheDocument();
    expect(screen.getByLabelText('Home row')).toBeInTheDocument();
    expect(screen.getByLabelText('Bottom row')).toBeInTheDocument();
    expect(screen.getByLabelText('Space bar')).toBeInTheDocument();
  });

  it('renders the additional modifier keys', () => {
    render(<VirtualKeyboard />);

    expect(screen.getByText('Tab')).toBeInTheDocument();
    expect(screen.getByText('Caps')).toBeInTheDocument();
    expect(screen.getAllByText('Shift')).toHaveLength(2);
    expect(screen.getByText('Enter')).toBeInTheDocument();
    expect(screen.getByText('Backspace')).toBeInTheDocument();
  });

  it('highlights J as the target key and identifies Right Index', () => {
    render(<VirtualKeyboard targetKey="J" />);

    const targetKey = screen.getByRole('img', {
      name: /key j, press with right index finger, target key/i,
    });

    expect(targetKey).toBeInTheDocument();
    expect(targetKey).toHaveAttribute('data-state', 'target');
    expect(targetKey).toHaveAttribute('data-finger', 'Right Index');
    expect(targetKey).toHaveAttribute('data-finger-highlighted', 'true');
    expect(targetKey).toHaveClass('key-component--target');
    expect(targetKey).toHaveClass('key-component--finger-highlighted');

    expect(screen.getByRole('status')).toHaveTextContent(
      'Use Right Index finger for J',
    );
  });

  it('supports disabled keys', () => {
    render(<VirtualKeyboard targetKey="J" disabledKeys={['J', 'KeyF']} />);

    const targetKey = screen.getByRole('img', {
      name: /key j.*disabled, not part of the current drill/i,
    });

    expect(targetKey).toHaveAttribute('data-state', 'disabled');
    expect(targetKey).toHaveAttribute('aria-disabled', 'true');
  });

  it('can hide the finger indicator', () => {
    render(<VirtualKeyboard targetKey="J" showFingerIndicator={false} />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('supports targeting a key using its KeyboardEvent code', () => {
    render(<VirtualKeyboard targetKey="KeyJ" />);

    const targetKey = screen.getByRole('img', {
      name: /key j.*target key/i,
    });

    expect(targetKey).toHaveAttribute('data-state', 'target');
  });
});
