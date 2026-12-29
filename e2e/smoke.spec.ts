
import { expect, test } from '@playwright/test';

test('homepage has the TypeSeekho page title', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('TypeSeekho');
});
