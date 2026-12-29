
import { describe, expect, it } from 'vitest';

import {
  allTypingTestPassages,
  typingTestTexts,
  validateTypingTestCatalog,
} from './typingTestTexts';

describe('Typing Test Passages Catalog', () => {
  it('contains at least 5 passages in every difficulty tier', () => {
    expect(typingTestTexts.easy.length).toBeGreaterThanOrEqual(5);
    expect(typingTestTexts.medium.length).toBeGreaterThanOrEqual(5);
    expect(typingTestTexts.hard.length).toBeGreaterThanOrEqual(5);
  });

  it('contains at least 300 words in every passage', () => {
    for (const passage of allTypingTestPassages) {
      const actualWordCount = passage.text
        .split(/\s+/)
        .filter(Boolean).length;

      expect(
        actualWordCount,
        `${passage.id} has only ${actualWordCount} words`,
      ).toBeGreaterThanOrEqual(300);
    }
  });

  it('stores accurate word counts', () => {
    for (const passage of allTypingTestPassages) {
      const actualWordCount = passage.text
        .split(/\s+/)
        .filter(Boolean).length;

      expect(passage.wordCount).toBe(actualWordCount);
    }
  });

  it('has unique passage IDs', () => {
    const ids = allTypingTestPassages.map((passage) => passage.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('passes the catalog validation function', () => {
    expect(validateTypingTestCatalog()).toEqual({
      valid: true,
      errors: [],
    });
  });
});
