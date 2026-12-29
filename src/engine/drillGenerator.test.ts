import { describe, expect, it } from 'vitest';

import { generateWeakKeyDrill } from './drillGenerator';

describe('generateWeakKeyDrill', () => {
  it('returns an empty string when no weak keys are provided', () => {
    expect(generateWeakKeyDrill([])).toBe('');
  });

  it('generates a drill containing the targeted weak key', () => {
    const result = generateWeakKeyDrill(['R']);

    expect(result).toContain('r');
  });

  it('includes neighboring and home-row anchor keys for R', () => {
    const result = generateWeakKeyDrill(['R']);

    expect(result).toContain('e');
    expect(result).toContain('t');
    expect(result).toContain('d');
    expect(result).toContain('f');
  });

  it('generates repetition-rich practice patterns', () => {
    const result = generateWeakKeyDrill(['R']);

    expect(result.split(' ').length).toBeGreaterThan(10);
    expect(
      result.split(' ').filter((key) => key === 'r').length,
    ).toBeGreaterThan(3);
  });

  it('supports multiple weak keys', () => {
    const result = generateWeakKeyDrill(['R', 'S']);

    expect(result).toContain('r');
    expect(result).toContain('s');
  });

  it('normalizes uppercase and whitespace', () => {
    const result = generateWeakKeyDrill([' R ', ' S ']);

    expect(result).toContain('r');
    expect(result).toContain('s');
    expect(result).not.toContain('R');
    expect(result).not.toContain('S');
  });

  it('ignores invalid keys and duplicate keys', () => {
    const result = generateWeakKeyDrill(['R', 'R', '', '12', '!']);

    expect(result).not.toContain('!');
    expect(result).not.toContain('1');
    expect(result.split(' ').filter((key) => key === 'r').length).toBe(6);
  });

  it('generates drills for home-row weak keys', () => {
    const result = generateWeakKeyDrill(['F']);

    expect(result).toContain('f');
    expect(result).toContain('d');
    expect(result).toContain('g');
  });

  it('generates drills for bottom-row weak keys', () => {
    const result = generateWeakKeyDrill(['V']);

    expect(result).toContain('v');
    expect(result).toContain('c');
    expect(result).toContain('b');
    expect(result).toContain('f');
    expect(result).toContain('g');
  });
});
