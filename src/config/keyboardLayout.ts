export type FingerAssignment =
  | 'Left Pinky'
  | 'Left Ring'
  | 'Left Middle'
  | 'Left Index'
  | 'Right Index'
  | 'Right Middle'
  | 'Right Ring'
  | 'Right Pinky';

export type KeyboardFinger = FingerAssignment | 'Thumb';

export type FingerColorToken =
  | '--finger-left-pinky'
  | '--finger-left-ring'
  | '--finger-left-middle'
  | '--finger-left-index'
  | '--finger-right-index'
  | '--finger-right-middle'
  | '--finger-right-ring'
  | '--finger-right-pinky';

export interface KeyboardKey {
  code: string;
  label: string;
  shiftLabel: string;
  finger: KeyboardFinger;
  colorToken: FingerColorToken | null;
}

export interface KeyboardRow {
  id: 'number' | 'top' | 'home' | 'bottom' | 'space';
  label: string;
  keys: KeyboardKey[];
}

export const FINGER_COLOR_TOKENS: Record<FingerAssignment, FingerColorToken> = {
  'Left Pinky': '--finger-left-pinky',
  'Left Ring': '--finger-left-ring',
  'Left Middle': '--finger-left-middle',
  'Left Index': '--finger-left-index',
  'Right Index': '--finger-right-index',
  'Right Middle': '--finger-right-middle',
  'Right Ring': '--finger-right-ring',
  'Right Pinky': '--finger-right-pinky',
};

function createKey(
  code: string,
  label: string,
  shiftLabel: string,
  finger: FingerAssignment,
): KeyboardKey {
  return {
    code,
    label,
    shiftLabel,
    finger,
    colorToken: FINGER_COLOR_TOKENS[finger],
  };
}

export const KEYBOARD_LAYOUT: KeyboardRow[] = [
  {
    id: 'number',
    label: 'Number row',
    keys: [
      createKey('Digit1', '1', '!', 'Left Pinky'),
      createKey('Digit2', '2', '@', 'Left Ring'),
      createKey('Digit3', '3', '#', 'Left Middle'),
      createKey('Digit4', '4', '$', 'Left Index'),
      createKey('Digit5', '5', '%', 'Left Index'),
      createKey('Digit6', '6', '^', 'Right Index'),
      createKey('Digit7', '7', '&', 'Right Index'),
      createKey('Digit8', '8', '*', 'Right Middle'),
      createKey('Digit9', '9', '(', 'Right Ring'),
      createKey('Digit0', '0', ')', 'Right Pinky'),
      createKey('Minus', '-', '_', 'Right Pinky'),
      createKey('Equal', '=', '+', 'Right Pinky'),
    ],
  },
  {
    id: 'top',
    label: 'Top row',
    keys: [
      createKey('KeyQ', 'Q', 'Q', 'Left Pinky'),
      createKey('KeyW', 'W', 'W', 'Left Ring'),
      createKey('KeyE', 'E', 'E', 'Left Middle'),
      createKey('KeyR', 'R', 'R', 'Left Index'),
      createKey('KeyT', 'T', 'T', 'Left Index'),
      createKey('KeyY', 'Y', 'Y', 'Right Index'),
      createKey('KeyU', 'U', 'U', 'Right Index'),
      createKey('KeyI', 'I', 'I', 'Right Middle'),
      createKey('KeyO', 'O', 'O', 'Right Ring'),
      createKey('KeyP', 'P', 'P', 'Right Pinky'),
      createKey('BracketLeft', '[', '{', 'Right Pinky'),
      createKey('BracketRight', ']', '}', 'Right Pinky'),
      createKey('Backslash', '\\', '|', 'Right Pinky'),
    ],
  },
  {
    id: 'home',
    label: 'Home row',
    keys: [
      createKey('KeyA', 'A', 'A', 'Left Pinky'),
      createKey('KeyS', 'S', 'S', 'Left Ring'),
      createKey('KeyD', 'D', 'D', 'Left Middle'),
      createKey('KeyF', 'F', 'F', 'Left Index'),
      createKey('KeyG', 'G', 'G', 'Left Index'),
      createKey('KeyH', 'H', 'H', 'Right Index'),
      createKey('KeyJ', 'J', 'J', 'Right Index'),
      createKey('KeyK', 'K', 'K', 'Right Middle'),
      createKey('KeyL', 'L', 'L', 'Right Ring'),
      createKey('Semicolon', ';', ':', 'Right Pinky'),
      createKey('Quote', "'", '"', 'Right Pinky'),
    ],
  },
  {
    id: 'bottom',
    label: 'Bottom row',
    keys: [
      createKey('KeyZ', 'Z', 'Z', 'Left Pinky'),
      createKey('KeyX', 'X', 'X', 'Left Ring'),
      createKey('KeyC', 'C', 'C', 'Left Middle'),
      createKey('KeyV', 'V', 'V', 'Left Index'),
      createKey('KeyB', 'B', 'B', 'Left Index'),
      createKey('KeyN', 'N', 'N', 'Right Index'),
      createKey('KeyM', 'M', 'M', 'Right Index'),
      createKey('Comma', ',', '<', 'Right Middle'),
      createKey('Period', '.', '>', 'Right Ring'),
      createKey('Slash', '/', '?', 'Right Pinky'),
    ],
  },
  {
    id: 'space',
    label: 'Space bar',
    keys: [
      {
        code: 'Space',
        label: 'Space',
        shiftLabel: 'Space',
        finger: 'Thumb',
        colorToken: null,
      },
    ],
  },
];
