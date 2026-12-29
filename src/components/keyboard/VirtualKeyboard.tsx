
import { useState } from 'react';

import type {
  FingerAssignment,
  KeyboardFinger,
  KeyboardKey,
  KeyboardRow,
} from '../../config/keyboardLayout';
import { KEYBOARD_LAYOUT } from '../../config/keyboardLayout';
import { FingerGuideLegend } from './FingerGuideLegend';
import { KeyComponent, type KeyVisualState } from './KeyComponent';

export interface VirtualKeyboardProps {
  targetKey?: string;
  disabledKeys?: string[];
  showFingerIndicator?: boolean;
  showFingerGuide?: boolean;
  lastTypedKey?: string;
  lastTypedCorrect?: boolean;
  typingFeedbackId?: number;
  className?: string;
}

interface DisplayKey {
  keyboardKey: KeyboardKey;
  widthClass: string;
}

function createSpecialKey(
  code: string,
  label: string,
  finger: FingerAssignment,
): KeyboardKey {
  return {
    code,
    label,
    shiftLabel: label,
    finger,
    colorToken: null,
  };
}

const SPECIAL_KEYS = {
  tab: createSpecialKey('Tab', 'Tab', 'Left Pinky'),
  caps: createSpecialKey('CapsLock', 'Caps', 'Left Pinky'),
  leftShift: createSpecialKey('ShiftLeft', 'Shift', 'Left Pinky'),
  rightShift: createSpecialKey('ShiftRight', 'Shift', 'Right Pinky'),
  enter: createSpecialKey('Enter', 'Enter', 'Right Pinky'),
  backspace: createSpecialKey('Backspace', 'Backspace', 'Right Pinky'),
};

function getDisplayRows(): {
  row: KeyboardRow;
  keys: DisplayKey[];
}[] {
  return KEYBOARD_LAYOUT.map((row) => {
    const keys: DisplayKey[] = row.keys.map((keyboardKey) => ({
      keyboardKey,
      widthClass: keyboardKey.code === 'Space' ? 'flex-[6]' : 'flex-1',
    }));

    if (row.id === 'number') {
      keys.push({
        keyboardKey: SPECIAL_KEYS.backspace,
        widthClass: 'flex-[1.8]',
      });
    }

    if (row.id === 'top') {
      keys.unshift({
        keyboardKey: SPECIAL_KEYS.tab,
        widthClass: 'flex-[1.5]',
      });
    }

    if (row.id === 'home') {
      keys.unshift({
        keyboardKey: SPECIAL_KEYS.caps,
        widthClass: 'flex-[1.8]',
      });

      keys.push({
        keyboardKey: SPECIAL_KEYS.enter,
        widthClass: 'flex-[1.8]',
      });
    }

    if (row.id === 'bottom') {
      keys.unshift({
        keyboardKey: SPECIAL_KEYS.leftShift,
        widthClass: 'flex-[2.2]',
      });

      keys.push({
        keyboardKey: SPECIAL_KEYS.rightShift,
        widthClass: 'flex-[2.2]',
      });
    }

    return { row, keys };
  });
}

function normalizeTarget(targetKey: string): string {
  return targetKey.trim().toLowerCase();
}

function isTargetKey(key: KeyboardKey, targetKey?: string): boolean {
  if (!targetKey) return false;

  const target = normalizeTarget(targetKey);

  return (
    normalizeTarget(key.label) === target ||
    normalizeTarget(key.code) === target
  );
}

function isPressedKey(key: KeyboardKey, lastTypedKey?: string): boolean {
  if (lastTypedKey === undefined) return false;

  const typed = normalizeTarget(lastTypedKey);

  return (
    normalizeTarget(key.label) === typed ||
    normalizeTarget(key.code) === typed
  );
}

export function VirtualKeyboard({
  targetKey,
  disabledKeys = [],
  showFingerIndicator = true,
  showFingerGuide = true,
  lastTypedKey,
  lastTypedCorrect,
  typingFeedbackId = 0,
  className = '',
}: VirtualKeyboardProps) {
  const [selectedFinger, setSelectedFinger] =
    useState<KeyboardFinger | null>(null);

  const [showFingerColors, setShowFingerColors] = useState(true);

  const displayRows = getDisplayRows();

  const allKeys = displayRows.flatMap(({ keys }) =>
    keys.map(({ keyboardKey }) => keyboardKey),
  );

  const target = targetKey
    ? allKeys.find((key) => isTargetKey(key, targetKey))
    : undefined;

  // The upcoming target finger always takes priority.
  const targetFinger = target?.finger;
  const activeFinger = targetFinger ?? selectedFinger;

  // Identify the physical finger associated with the last keystroke.
  const pressedKey =
    lastTypedKey !== undefined
      ? allKeys.find((key) => isPressedKey(key, lastTypedKey))
      : undefined;

  const pressedFinger = pressedKey?.finger ?? null;

  const pressCorrect = lastTypedCorrect ?? false;

  const hasTypingFeedback =
    lastTypedKey !== undefined && pressedFinger !== null;

  const fingerLabel =
    activeFinger === 'Thumb'
      ? 'Thumb'
      : activeFinger
        ? `${activeFinger} finger`
        : 'No target selected';

  const normalizedDisabledKeys = disabledKeys.map(normalizeTarget);

  return (
    <section
      aria-label="Virtual QWERTY keyboard"
      className={`w-full space-y-4 ${className}`.trim()}
    >
      <div
        className="w-full overflow-x-auto pb-3"
        data-testid="keyboard-scroll-container"
      >
        <div className="mx-auto flex min-w-[680px] max-w-5xl flex-col gap-2 px-1">
          {displayRows.map(({ row, keys }) => (
            <div
              key={row.id}
              aria-label={row.label}
              className="flex w-full items-stretch justify-center gap-1.5"
            >
              {keys.map(({ keyboardKey, widthClass }) => {
                const isTarget = isTargetKey(keyboardKey, targetKey);

                const isDisabled =
                  normalizedDisabledKeys.includes(
                    normalizeTarget(keyboardKey.label),
                  ) ||
                  normalizedDisabledKeys.includes(
                    normalizeTarget(keyboardKey.code),
                  );

                const isFingerHighlighted =
                  Boolean(activeFinger) &&
                  keyboardKey.finger === activeFinger;

                const isPressed = isPressedKey(keyboardKey, lastTypedKey);

                const feedbackClass = isPressed
                  ? pressCorrect
                    ? 'key-press-correct'
                    : 'key-press-incorrect'
                  : '';

                const state: KeyVisualState = isTarget ? 'target' : 'default';

                return (
                  <div
                    key={`${keyboardKey.code}-${isPressed ? typingFeedbackId : 'idle'}`}
                    className={`min-w-0 ${widthClass}`}
                  >
                    <KeyComponent
                      keyboardKey={keyboardKey}
                      state={state}
                      fingerHighlighted={isFingerHighlighted}
                      disabled={isDisabled}
                      showFingerColors={showFingerColors}
                      className={`h-12 w-full min-w-0 rounded-lg text-xs sm:h-14 sm:text-sm ${feedbackClass}`}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {showFingerIndicator && (
        <div
          className="flex min-h-10 items-center justify-center"
          aria-live="polite"
          aria-atomic="true"
        >
          <p
            role="status"
            data-testid="finger-indicator"
            className="rounded-full border border-border bg-surface-tint px-4 py-2 text-sm font-medium text-ink"
          >
            {target
              ? `Use ${fingerLabel} for ${target.label}`
              : selectedFinger
                ? `Selected: ${fingerLabel}`
                : fingerLabel}
          </p>
        </div>
      )}

      {showFingerGuide && (
        <FingerGuideLegend
          selectedFinger={activeFinger}
          onSelectFinger={setSelectedFinger}
          showFingerColors={showFingerColors}
          onToggleFingerColors={() =>
            setShowFingerColors((current) => !current)
          }
          pressedFinger={hasTypingFeedback ? pressedFinger : null}
          pressCorrect={pressCorrect}
          feedbackId={typingFeedbackId}
        />
      )}
    </section>
  );
}

export default VirtualKeyboard;
