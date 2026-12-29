import type { Setting } from '../types/db';
import { db } from './index';

/**
 * Retrieves a setting by key.
 * Returns undefined when the setting does not exist.
 */
export async function getSetting(key: string): Promise<unknown | undefined> {
  const setting = await db.settings.get(key);
  return setting?.value;
}

/**
 * Saves or updates a setting.
 */
export async function saveSetting(key: string, val: unknown): Promise<void> {
  const setting: Setting = {
    key,
    value: val,
  };

  await db.settings.put(setting);
}
