import 'fake-indexeddb/auto';

import { afterEach, describe, expect, it } from 'vitest';

import { db } from './index';

describe('TypeSeekhoDB', () => {
  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('opens the database with all version 1 tables', async () => {
    await db.open();

    expect(db.isOpen()).toBe(true);

    expect(db.tables.map((table) => table.name)).toEqual(
      expect.arrayContaining([
        'lessonProgress',
        'lessonAttempts',
        'practiceSessions',
        'gameSessions',
        'typingTests',
        'keyStats',
        'achievements',
        'settings',
      ]),
    );

    expect(db.verno).toBe(2);
  });
});
