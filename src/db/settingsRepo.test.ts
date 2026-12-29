import 'fake-indexeddb/auto';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { db } from './index';
import { getSetting, saveSetting } from './settingsRepo';

describe('Settings Repository', () => {
  beforeEach(async () => {
    if (!db.isOpen()) {
      await db.open();
    }
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('saves and retrieves a setting', async () => {
    await saveSetting('soundEnabled', true);

    const value = await getSetting('soundEnabled');

    expect(value).toBe(true);
  });

  it('updates an existing setting', async () => {
    await saveSetting('soundEnabled', true);
    await saveSetting('soundEnabled', false);

    const value = await getSetting('soundEnabled');

    expect(value).toBe(false);
    expect(await db.settings.count()).toBe(1);
  });

  it('returns undefined for a setting that does not exist', async () => {
    const value = await getSetting('unknownSetting');

    expect(value).toBeUndefined();
  });

  it('supports saving complex setting values', async () => {
    const preferences = {
      theme: 'dark',
      soundEnabled: true,
      fontSize: 18,
    };

    await saveSetting('preferences', preferences);

    const value = await getSetting('preferences');

    expect(value).toEqual(preferences);
  });
});
