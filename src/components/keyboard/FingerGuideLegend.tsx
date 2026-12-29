
import { useState } from 'react';

import {
  FINGER_COLOR_TOKENS,
  KEYBOARD_LAYOUT,
  type KeyboardFinger,
} from '../../config/keyboardLayout';

interface FingerGuideItem {
  finger: KeyboardFinger;
  hand: 'Left hand' | 'Right hand';
  anchorKey: string;
}

const FINGER_GUIDE: FingerGuideItem[] = [
  { finger: 'Left Pinky', hand: 'Left hand', anchorKey: 'A' },
  { finger: 'Left Ring', hand: 'Left hand', anchorKey: 'S' },
  { finger: 'Left Middle', hand: 'Left hand', anchorKey: 'D' },
  { finger: 'Left Index', hand: 'Left hand', anchorKey: 'F' },
  { finger: 'Right Index', hand: 'Right hand', anchorKey: 'J' },
  { finger: 'Right Middle', hand: 'Right hand', anchorKey: 'K' },
  { finger: 'Right Ring', hand: 'Right hand', anchorKey: 'L' },
  { finger: 'Right Pinky', hand: 'Right hand', anchorKey: ';' },
];

const THUMB_FINGER: FingerGuideItem = {
  finger: 'Thumb',
  hand: 'Left hand',
  anchorKey: 'Space',
};

export interface FingerGuideLegendProps {
  selectedFinger?: KeyboardFinger | null;
  onSelectFinger?: (finger: KeyboardFinger | null) => void;
  showFingerColors?: boolean;
  onToggleFingerColors?: () => void;

  // Live typing feedback
  pressedFinger?: KeyboardFinger | null;
  pressCorrect?: boolean;
  feedbackId?: number;
}

function getFingerColor(finger: KeyboardFinger): string {
  if (finger === 'Thumb') {
    return 'var(--color-primary)';
  }

  return `var(${FINGER_COLOR_TOKENS[finger]})`;
}

function getFingerKeys(finger: KeyboardFinger): string[] {
  return KEYBOARD_LAYOUT.flatMap((row) => row.keys)
    .filter((key) => key.finger === finger)
    .map((key) => key.label);
}

function FingerHandIllustration({
  selectedFinger,
  pressedFinger,
  pressCorrect,
  feedbackId,
}: {
  selectedFinger: KeyboardFinger | null;
  pressedFinger: KeyboardFinger | null;
  pressCorrect: boolean;
  feedbackId: number;
}) {
  const fingerShapes: {
    finger: KeyboardFinger;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
  }[] = [
    { finger: 'Left Pinky', x: 38, y: 46, width: 17, height: 64, rotation: -8 },
    { finger: 'Left Ring', x: 62, y: 22, width: 18, height: 88, rotation: -3 },
    {
      finger: 'Left Middle',
      x: 87,
      y: 10,
      width: 19,
      height: 100,
      rotation: 0,
    },
    { finger: 'Left Index', x: 113, y: 30, width: 19, height: 80, rotation: 5 },
    {
      finger: 'Right Index',
      x: 267,
      y: 30,
      width: 19,
      height: 80,
      rotation: -5,
    },
    {
      finger: 'Right Middle',
      x: 291,
      y: 10,
      width: 19,
      height: 100,
      rotation: 0,
    },
    { finger: 'Right Ring', x: 316, y: 22, width: 18, height: 88, rotation: 3 },
    {
      finger: 'Right Pinky',
      x: 341,
      y: 46,
      width: 17,
      height: 64,
      rotation: 8,
    },
  ];

  const feedbackClass = pressCorrect
    ? 'finger-press-correct'
    : 'finger-press-incorrect';

  const isThumbPressed = pressedFinger === 'Thumb';

  return (
    <svg
      viewBox="0 0 400 190"
      role="img"
      aria-label="Illustration of left and right hands showing finger positions"
      className="mx-auto h-auto w-full max-w-xl"
    >
      {fingerShapes.map((shape) => {
        const active = selectedFinger === shape.finger;
        const pressed = pressedFinger === shape.finger;
        const color = getFingerColor(shape.finger);

        return (
          <g
            key={`${shape.finger}-${pressed ? feedbackId : 'idle'}`}
            transform={`rotate(${shape.rotation} ${shape.x + shape.width / 2} ${shape.y + shape.height})`}
            className={pressed ? feedbackClass : undefined}
          >
            <rect
              x={shape.x}
              y={shape.y}
              width={shape.width}
              height={shape.height}
              rx="9"
              fill={active ? color : '#ffffff'}
              stroke={active ? color : '#d5dcd5'}
              strokeWidth={active ? 3 : 1.5}
              data-pressed={pressed}
            />
          </g>
        );
      })}

      {/* Left thumb */}
      <path
        key={`left-thumb-${isThumbPressed ? feedbackId : 'idle'}`}
        d="M43 104 C30 111 34 143 56 157 C77 171 116 170 139 151 L151 137 C156 130 151 121 142 121 L128 128 L128 108 C126 98 113 98 109 109 L106 119 L104 106 C101 97 88 98 85 109 L81 120 L78 107 C74 98 62 101 61 111 L60 120 C55 109 50 103 43 104Z"
        fill={selectedFinger === 'Thumb' ? getFingerColor('Thumb') : '#ffffff'}
        stroke={
          selectedFinger === 'Thumb' ? getFingerColor('Thumb') : '#d5dcd5'
        }
        strokeWidth="1.5"
        className={isThumbPressed ? feedbackClass : undefined}
        data-finger="Thumb"
        data-pressed={isThumbPressed}
      />

      {/* Right thumb */}
      <path
        key={`right-thumb-${isThumbPressed ? feedbackId : 'idle'}`}
        d="M357 104 C370 111 366 143 344 157 C323 171 284 170 261 151 L249 137 C244 130 249 121 258 121 L272 128 L272 108 C274 98 287 98 291 109 L294 119 L296 106 C299 97 312 98 315 109 L319 120 L322 107 C326 98 338 101 339 111 L340 120 C345 109 350 103 357 104Z"
        fill={selectedFinger === 'Thumb' ? getFingerColor('Thumb') : '#ffffff'}
        stroke={
          selectedFinger === 'Thumb' ? getFingerColor('Thumb') : '#d5dcd5'
        }
        strokeWidth="1.5"
        className={isThumbPressed ? feedbackClass : undefined}
        data-finger="Thumb"
        data-pressed={isThumbPressed}
      />

      <path
        d="M139 145 L154 151"
        stroke="#d5dcd5"
        strokeWidth="10"
        strokeLinecap="round"
      />

      <path
        d="M261 145 L246 151"
        stroke="#d5dcd5"
        strokeWidth="10"
        strokeLinecap="round"
      />

      <text x="100" y="184" textAnchor="middle" fontSize="10" fill="#53584f">
        Left hand
      </text>
      <text x="300" y="184" textAnchor="middle" fontSize="10" fill="#53584f">
        Right hand
      </text>
    </svg>
  );
}

export function FingerGuideLegend({
  selectedFinger: controlledFinger,
  onSelectFinger,
  showFingerColors = true,
  onToggleFingerColors,
  pressedFinger = null,
  pressCorrect = false,
  feedbackId = 0,
}: FingerGuideLegendProps) {
  const [internalFinger, setInternalFinger] = useState<KeyboardFinger | null>(
    null,
  );

  const isControlled = controlledFinger !== undefined;
  const selectedFinger = isControlled ? controlledFinger : internalFinger;

  function selectFinger(finger: KeyboardFinger) {
    const nextFinger = selectedFinger === finger ? null : finger;

    if (!isControlled) {
      setInternalFinger(nextFinger);
    }

    onSelectFinger?.(nextFinger);
  }

  const leftHand = FINGER_GUIDE.filter((item) => item.hand === 'Left hand');
  const rightHand = FINGER_GUIDE.filter((item) => item.hand === 'Right hand');

  const selectedKeys = selectedFinger ? getFingerKeys(selectedFinger) : [];

  function renderFingerButton(item: FingerGuideItem) {
    const active = selectedFinger === item.finger;

    return (
      <button
        key={item.finger}
        type="button"
        data-testid={`finger-selector-${item.finger}`}
        aria-pressed={active}
        aria-label={`Select ${item.finger}`}
        onClick={() => selectFinger(item.finger)}
        className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          active
            ? 'border-ink bg-ink text-white shadow-sm'
            : 'border-border bg-white text-ink hover:border-primary'
        }`}
      >
        <span
          aria-hidden="true"
          data-testid={`finger-color-${item.finger}`}
          data-color-token={
            item.finger === 'Thumb'
              ? undefined
              : FINGER_COLOR_TOKENS[item.finger]
          }
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: getFingerColor(item.finger) }}
        />
        {item.finger}
      </button>
    );
  }

  function renderFingerRow(item: FingerGuideItem) {
    return (
      <div
        key={item.finger}
        data-finger={item.finger}
        className="flex items-center gap-3 border-b border-border py-2"
      >
        <span
          aria-hidden="true"
          data-testid={`finger-color-${item.finger}`}
          data-color-token={
            item.finger === 'Thumb'
              ? undefined
              : FINGER_COLOR_TOKENS[item.finger]
          }
          className="h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: getFingerColor(item.finger) }}
        />

        <span className="flex-1 text-sm font-medium text-slate-900">
          {item.finger}
        </span>

        <span className="font-mono text-xs text-ink-soft">
          {getFingerKeys(item.finger).join(' ')}
        </span>
      </div>
    );
  }

  return (
    <section aria-labelledby="finger-guide-title" className="w-full space-y-5">
      <div>
        <h2 id="finger-guide-title" className="text-lg font-bold text-ink">
          Finger Placement Guide
        </h2>

        <p className="mt-1 text-sm leading-6 text-ink-soft">
          Click any finger or key to see which finger owns it. Nothing here is
          timed or scored. It is a reference to come back to.
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Choose a finger
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-bold text-ink">Left hand</h3>
            <div className="flex flex-wrap gap-2">
              {leftHand.map(renderFingerButton)}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold text-ink">Right hand</h3>
            <div className="flex flex-wrap gap-2">
              {rightHand.map(renderFingerButton)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {renderFingerButton(THUMB_FINGER)}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface-tint p-4 sm:p-6">
        <FingerHandIllustration
          selectedFinger={selectedFinger}
          pressedFinger={pressedFinger}
          pressCorrect={pressCorrect}
          feedbackId={feedbackId}
        />

        <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-ink-soft">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            Selected finger
          </span>
          <span>Left and right hand placement</span>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        {selectedFinger ? (
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-lg border-2 font-bold text-ink"
              style={{
                backgroundColor: `color-mix(in srgb, ${getFingerColor(selectedFinger)} 20%, white)`,
                borderColor: getFingerColor(selectedFinger),
              }}
            >
              {selectedFinger === 'Thumb'
                ? 'Space'
                : FINGER_GUIDE.find((item) => item.finger === selectedFinger)
                    ?.anchorKey}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">{selectedFinger}</p>
              <p className="text-xs text-ink-soft">
                Keys controlled by this finger
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selectedKeys.map((key) => (
                <span
                  key={key}
                  className="rounded-md border px-2 py-1 font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${getFingerColor(selectedFinger)} 20%, white)`,
                    borderColor: getFingerColor(selectedFinger),
                  }}
                >
                  {key}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-soft">
            Select any finger above to see its assigned keys.
          </p>
        )}
      </div>

      {onToggleFingerColors && (
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            checked={showFingerColors}
            onChange={onToggleFingerColors}
            className="h-4 w-4 accent-primary"
          />
          Show finger colors on keyboard
        </label>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div aria-label="Left hand finger assignments">
          {leftHand.map(renderFingerRow)}
        </div>

        <div aria-label="Right hand finger assignments">
          {rightHand.map(renderFingerRow)}
        </div>
      </div>

      <div
        role="group"
        aria-label="Home row anchor keys"
        className="rounded-xl border border-border bg-surface p-4"
      >
        <h3 className="text-sm font-bold text-ink">Home-row anchor keys</h3>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {(['F', 'J'] as const).map((key) => (
            <div key={key} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-primary bg-white text-lg font-bold text-ink shadow-sm">
                {key}
              </span>

              <div>
                <p className="text-sm font-semibold text-ink">
                  {key === 'F' ? 'F key anchor' : 'J key anchor'}
                </p>
                <p className="text-xs text-ink-soft">Feel the raised bump</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink-soft">
          The physical bumps on F and J help you locate the home row without
          looking at your keyboard.
        </p>
      </div>
    </section>
  );
}

export default FingerGuideLegend;
