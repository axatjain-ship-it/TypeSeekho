/**
 * Converts invalid, negative, or non-finite values to zero.
 */
function toNonNegativeNumber(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/**
 * Calculates Gross Words Per Minute.
 *
 * Standard typing convention: 5 characters = 1 word.
 *
 * Formula:
 * (total characters / 5) / elapsed minutes
 */
export function calculateGrossWPM(
  totalChars: number,
  elapsedMinutes: number,
): number {
  const characters = toNonNegativeNumber(totalChars);
  const minutes = toNonNegativeNumber(elapsedMinutes);

  if (minutes === 0) {
    return 0;
  }

  return characters / 5 / minutes;
}

/**
 * Calculates Net Words Per Minute.
 *
 * Formula:
 * Gross WPM - (uncorrected errors / elapsed minutes)
 *
 * Net WPM cannot be negative.
 */
export function calculateNetWPM(
  grossWpm: number,
  uncorrectedErrors: number,
  elapsedMinutes: number,
): number {
  const gross = toNonNegativeNumber(grossWpm);
  const errors = toNonNegativeNumber(uncorrectedErrors);
  const minutes = toNonNegativeNumber(elapsedMinutes);

  if (minutes === 0) {
    return 0;
  }

  return Math.max(0, gross - errors / minutes);
}

/**
 * Calculates typing accuracy as a percentage.
 *
 * Formula:
 * (correct entries / total entries) * 100
 */
export function calculateAccuracy(
  correctEntries: number,
  totalEntries: number,
): number {
  const correct = toNonNegativeNumber(correctEntries);
  const total = toNonNegativeNumber(totalEntries);

  if (total === 0) {
    return 0;
  }

  return Math.min(100, (correct / total) * 100);
}

/**
 * Formats milliseconds as MM:SS.
 *
 * Examples:
 * 65000  -> "01:05"
 * 120000 -> "02:00"
 * 5000   -> "00:05"
 *
 * Minutes are not capped at 59.
 */
export function formatDuration(milliseconds: number): string {
  const safeMilliseconds = toNonNegativeNumber(milliseconds);
  const totalSeconds = Math.floor(safeMilliseconds / 1000);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
}
