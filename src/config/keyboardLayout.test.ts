import { describe, expect, it } from 'vitest';

import {
  FINGER_COLOR_TOKENS,
  type FingerAssignment,
  KEYBOARD_LAYOUT,
} from './keyboardLayout';

describe('Keyboard layout configuration', () => {
  it('contains exactly 47 standard keys', () => {
    const allKeys = KEYBOARD_LAYOUT.flatMap((row) => row.keys);

    expect(allKeys).toHaveLength(47);
  });

  it('contains all five keyboard rows', () => {
    expect(KEYBOARD_LAYOUT.map((row) => row.id)).toEqual([
      'number',
      'top',
      'home',
      'bottom',
      'space',
    ]);
  });

  it('contains unique keyboard key codes', () => {
    const allKeys = KEYBOARD_LAYOUT.flatMap((row) => row.keys);
    const codes = allKeys.map((key) => key.code);

    expect(new Set(codes).size).toBe(codes.length);
  });

  it('assigns every non-space key to one of the eight fingers', () => {
    const allKeys = KEYBOARD_LAYOUT.flatMap((row) => row.keys);

    const validFingers: FingerAssignment[] = [
      'Left Pinky',
      'Left Ring',
      'Left Middle',
      'Left Index',
      'Right Index',
      'Right Middle',
      'Right Ring',
      'Right Pinky',
    ];

    allKeys
      .filter((key) => key.code !== 'Space')
      .forEach((key) => {
        expect(validFingers).toContain(key.finger);
        expect(key.colorToken).toBe(
          FINGER_COLOR_TOKENS[key.finger as FingerAssignment],
        );
      });
  });

  it('assigns the space bar to the thumb without a finger color token', () => {
    const spaceKey = KEYBOARD_LAYOUT.find((row) => row.id === 'space')?.keys[0];

    expect(spaceKey).toMatchObject({
      code: 'Space',
      finger: 'Thumb',
      colorToken: null,
    });
  });

  it('includes the correct Shift labels for number-row symbols', () => {
    const numberRow = KEYBOARD_LAYOUT.find((row) => row.id === 'number');

    expect(numberRow?.keys.map((key) => key.shiftLabel)).toEqual([
      '!',
      '@',
      '#',
      '$',
      '%',
      '^',
      '&',
      '*',
      '(',
      ')',
      '_',
      '+',
    ]);
  });
});
