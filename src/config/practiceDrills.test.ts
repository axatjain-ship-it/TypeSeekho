import { describe, expect, it } from 'vitest';

import { practiceDrills } from './practiceDrills';

describe('practiceDrills', () => {
  it('contains exactly eight standard practice categories', () => {
    expect(practiceDrills).toHaveLength(8);
  });

  it('contains all required drill categories', () => {
    expect(practiceDrills.map((drill) => drill.id)).toEqual([
      'home-row',
      'top-row',
      'bottom-row',
      'number-row',
      'left-hand',
      'right-hand',
      'common-words',
      'full-sentences',
    ]);
  });

  it('provides metadata for every drill', () => {
    practiceDrills.forEach((drill) => {
      expect(drill.title.length).toBeGreaterThan(0);
      expect(drill.description.length).toBeGreaterThan(0);
      expect(drill.group).toBeTruthy();
      expect(drill.difficulty).toBeTruthy();
      expect(drill.estimatedMinutes).toBeGreaterThan(0);
    });
  });

  it('provides at least five non-empty prompts per drill', () => {
    practiceDrills.forEach((drill) => {
      expect(drill.prompts.length).toBeGreaterThanOrEqual(5);

      drill.prompts.forEach((prompt) => {
        expect(prompt.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it('provides target keys for keyboard-row drills', () => {
    practiceDrills
      .filter((drill) => drill.group === 'row')
      .forEach((drill) => {
        expect(drill.targetKeys.length).toBeGreaterThan(0);
      });
  });

  it('provides target keys for hand-based drills', () => {
    practiceDrills
      .filter((drill) => drill.group === 'hand')
      .forEach((drill) => {
        expect(drill.targetKeys.length).toBeGreaterThan(0);
      });
  });

  it('keeps real-typing drills independent of specific target keys', () => {
    practiceDrills
      .filter((drill) => drill.group === 'real-typing')
      .forEach((drill) => {
        expect(drill.targetKeys).toHaveLength(0);
      });
  });
});
