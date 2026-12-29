import { describe, expect, it } from 'vitest';

import {
  calculateAccuracy,
  calculateGrossWPM,
  calculateNetWPM,
  formatDuration,
} from './metrics';

describe('Typing metrics', () => {
  describe('calculateGrossWPM', () => {
    it('calculates 50 WPM for 250 characters in one minute', () => {
      expect(calculateGrossWPM(250, 1)).toBe(50);
    });

    it('calculates WPM for multiple minutes', () => {
      expect(calculateGrossWPM(500, 2)).toBe(50);
    });

    it('returns zero when elapsed time is zero', () => {
      expect(calculateGrossWPM(250, 0)).toBe(0);
    });

    it('returns zero for negative input', () => {
      expect(calculateGrossWPM(-250, 1)).toBe(0);
    });
  });

  describe('calculateNetWPM', () => {
    it('calculates 45 net WPM for 50 gross WPM and 5 errors in one minute', () => {
      expect(calculateNetWPM(50, 5, 1)).toBe(45);
    });

    it('accounts for elapsed time when calculating error penalty', () => {
      expect(calculateNetWPM(50, 5, 2)).toBe(47.5);
    });

    it('does not return negative WPM', () => {
      expect(calculateNetWPM(5, 10, 1)).toBe(0);
    });

    it('returns zero when elapsed time is zero', () => {
      expect(calculateNetWPM(50, 5, 0)).toBe(0);
    });
  });

  describe('calculateAccuracy', () => {
    it('calculates 98% accuracy for 245 correct entries out of 250', () => {
      expect(calculateAccuracy(245, 250)).toBe(98);
    });

    it('returns 100% when all entries are correct', () => {
      expect(calculateAccuracy(250, 250)).toBe(100);
    });

    it('returns zero when there are no entries', () => {
      expect(calculateAccuracy(0, 0)).toBe(0);
    });

    it('does not exceed 100%', () => {
      expect(calculateAccuracy(110, 100)).toBe(100);
    });
  });

  describe('formatDuration', () => {
    it('formats 65 seconds as 01:05', () => {
      expect(formatDuration(65000)).toBe('01:05');
    });

    it('formats two minutes as 02:00', () => {
      expect(formatDuration(120000)).toBe('02:00');
    });

    it('formats five seconds as 00:05', () => {
      expect(formatDuration(5000)).toBe('00:05');
    });

    it('discards milliseconds below one second', () => {
      expect(formatDuration(59999)).toBe('00:59');
    });

    it('handles durations longer than one hour', () => {
      expect(formatDuration(3600000)).toBe('60:00');
    });

    it('handles negative duration safely', () => {
      expect(formatDuration(-5000)).toBe('00:00');
    });
  });
});
