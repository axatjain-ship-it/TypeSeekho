import type { CSSProperties } from 'react';

import type { KeyboardKey } from '../../config/keyboardLayout';

export type KeyVisualState = 'default' | 'target' | 'correct' | 'incorrect';

export interface KeyComponentProps {
  keyboardKey: KeyboardKey;
  state?: KeyVisualState;
  fingerHighlighted?: boolean;
  disabled?: boolean;
  showShiftLabel?: boolean;
  showFingerColors?: boolean;
  className?: string;
}

const STATE_CLASSES: Record<KeyVisualState, string> = {
  default: 'key-component--default border-slate-300 text-slate-800',
  target:
    'key-component--target border-blue-500 bg-blue-100 text-blue-900 ring-2 ring-blue-300',
  correct:
    'key-component--correct border-green-600 bg-green-100 text-green-900',
  incorrect: 'key-component--incorrect border-red-600 bg-red-100 text-red-900',
};

export function KeyComponent({
  keyboardKey,
  state = 'default',
  fingerHighlighted = false,
  disabled = false,
  showShiftLabel = false,
  showFingerColors = true,
  className = '',
}: KeyComponentProps) {
  const effectiveState = disabled ? 'disabled' : state;

  const fingerDescription =
    keyboardKey.finger === 'Thumb' ? 'thumb' : `${keyboardKey.finger} finger`;

  const stateDescription: Record<KeyVisualState | 'disabled', string> = {
    default: 'default key',
    target: 'target key',
    correct: 'correctly pressed',
    incorrect: 'incorrectly pressed',
    disabled: 'disabled, not part of the current drill',
  };

  const accessibleLabel = [
    `Key ${keyboardKey.label}`,
    `press with ${fingerDescription}`,
    stateDescription[effectiveState],
    fingerHighlighted ? 'finger highlighted' : '',
  ]
    .filter(Boolean)
    .join(', ');

  const fingerColor = keyboardKey.colorToken
    ? `var(${keyboardKey.colorToken})`
    : 'var(--color-primary)';

  const useFingerTint = showFingerColors && !disabled && state === 'default';

  const fingerStyle: CSSProperties = {
    ...(useFingerTint
      ? {
          backgroundColor: `color-mix(in srgb, ${fingerColor} 17%, white)`,
          borderColor: `color-mix(in srgb, ${fingerColor} 65%, white)`,
        }
      : {}),
    ...(fingerHighlighted && !disabled
      ? {
          outline: `2px solid ${fingerColor}`,
          outlineOffset: '2px',
          boxShadow: `0 0 0 4px color-mix(in srgb, ${fingerColor} 20%, transparent)`,
        }
      : {}),
  };

  const displayLabel = showShiftLabel
    ? keyboardKey.shiftLabel
    : keyboardKey.label;

  const classes = [
    'key-component',
    'relative inline-flex items-center justify-center',
    'min-w-10 min-h-10 rounded-md border-2',
    'font-semibold select-none transition-all duration-150',
    'focus-visible:outline-none',
    'focus-visible:ring-2 focus-visible:ring-offset-2',
    !disabled ? STATE_CLASSES[state] : '',
    fingerHighlighted && !disabled ? 'key-component--finger-highlighted' : '',
    disabled
      ? 'key-component--disabled cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-50'
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      role="img"
      aria-label={accessibleLabel}
      aria-disabled={disabled || undefined}
      data-state={effectiveState}
      data-finger={keyboardKey.finger}
      data-finger-highlighted={fingerHighlighted && !disabled}
      data-finger-colored={useFingerTint}
      className={classes}
      style={fingerStyle}
    >
      <span aria-hidden="true">{displayLabel}</span>
    </div>
  );
}

export default KeyComponent;
