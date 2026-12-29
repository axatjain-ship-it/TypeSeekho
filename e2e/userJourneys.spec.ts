import { readFileSync } from 'node:fs';

import { expect, type Page, test } from '@playwright/test';

// Get the complete typing prompt after its characters become visible.
async function getTypingPrompt(page: Page): Promise<string> {
  const characters = page.locator('[data-testid^="typing-char-"]');

  await expect(characters.first()).toBeVisible({
    timeout: 15_000,
  });

  return characters.evaluateAll((elements) =>
    elements
      .map((element) => element.getAttribute('data-expected') ?? '')
      .join(''),
  );
}

// Complete a typing exercise.
async function completeTypingExercise(page: Page): Promise<void> {
  const prompt = await getTypingPrompt(page);

  expect(prompt.length).toBeGreaterThan(0);

  await page.keyboard.type(prompt, { delay: 0 });

  await expect(
    page.getByRole('heading', { name: 'Exercise Completed!' }),
  ).toBeVisible({ timeout: 15_000 });
}

// Navigate to and start the typing test.
async function startTypingTest(page: Page): Promise<void> {
  await page.clock.install();

  await page.goto('/test');

  await expect(
    page.getByRole('heading', { name: 'Typing Tests' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Start Test' }).click();

  await expect(page).toHaveURL(/\/test\/run$/, {
    timeout: 10_000,
  });

  await expect(
    page.getByRole('heading', { name: 'Typing Test' }),
  ).toBeVisible();

  await expect(page.getByText(/the timer starts automatically/i)).toBeVisible();

  await expect(
    page.locator('[data-testid^="typing-char-"]').first(),
  ).toBeVisible({ timeout: 15_000 });
}

// Finish the timed typing test using Playwright's fake clock.
async function finishTimedTypingTest(page: Page): Promise<void> {
  const firstCharacter = page.locator('[data-testid^="typing-char-"]').first();

  const expectedCharacter = await firstCharacter.getAttribute('data-expected');

  expect(expectedCharacter).toBeTruthy();

  await page.keyboard.type(expectedCharacter!, { delay: 0 });

  await expect(firstCharacter).toHaveAttribute('data-state', 'correct');

  await page.clock.fastForward(61_000);

  await expect(
    page.getByRole('button', { name: /view progress/i }),
  ).toBeVisible({ timeout: 10_000 });
}

// Open the Data Management section.
async function openDataManagement(page: Page): Promise<void> {
  await page.goto('/');

  await page.getByRole('button', { name: /settings/i }).click();

  await expect(
    page.getByRole('heading', { name: /data management/i }),
  ).toBeVisible();
}

// Reset all learning progress.
async function resetAllProgress(page: Page): Promise<void> {
  await page.getByRole('button', { name: /reset all progress/i }).click();

  await expect(
    page.getByRole('heading', { name: /reset all progress\?/i }),
  ).toBeVisible();

  await page.getByLabel(/type delete to confirm/i).fill('DELETE');

  await page.getByRole('button', { name: 'Permanently Reset' }).click();

  await expect(page).toHaveURL('/');
}

test.describe('TypeSeekho user journeys', () => {
  // TEST 1: Complete Lesson 1 and unlock Lesson 2.
  test('new user can complete Lesson 1 and unlock Lesson 2', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: 'Learn to type without looking down.',
      }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Start Learning →' }).click();

    await expect(page).toHaveURL(/\/learn\/1$/);

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Meet the keyboard',
      }),
    ).toBeVisible();

    await completeTypingExercise(page);

    await page
      .getByRole('button', { name: /continue to next lesson/i })
      .click();

    await expect(page).toHaveURL(/\/learn\/2$/);

    await expect(page.getByRole('heading', { name: 'Home row' })).toBeVisible();
  });

  // TEST 2: Typing test result persists after browser refresh.
  test('typing test result persists after browser refresh', async ({
    page,
  }) => {
    test.setTimeout(60_000);

    await startTypingTest(page);

    await finishTimedTypingTest(page);

    await page.getByRole('button', { name: /view progress/i }).click();

    await expect(page).toHaveURL(/\/progress$/);

    await expect(
      page.getByRole('heading', { name: 'Your Progress' }),
    ).toBeVisible();

    await expect(
      page.getByText(/showing your 1 saved typing test/i),
    ).toBeVisible();

    await page.reload();

    await expect(
      page.getByText(/showing your 1 saved typing test/i),
    ).toBeVisible();
  });

  // TEST 3: Export, reset, and restore learning data.
  test('user can export, reset, and restore learning data', async ({
    page,
  }) => {
    test.setTimeout(60_000);

    // Create a typing test result.
    await startTypingTest(page);

    await finishTimedTypingTest(page);

    await page.getByRole('button', { name: /view progress/i }).click();

    await expect(
      page.getByText(/showing your 1 saved typing test/i),
    ).toBeVisible();

    // Open Data Management.
    await openDataManagement(page);

    // Export the backup.
    const downloadPromise = page.waitForEvent('download');

    await page.getByRole('button', { name: /export data backup/i }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/typeseekho-backup-.*\.json/i);

    const backupPath = test.info().outputPath(download.suggestedFilename());

    await download.saveAs(backupPath);

    // Verify that the exported backup is valid JSON.
    const backupContent = readFileSync(backupPath, 'utf8');

    expect(() => JSON.parse(backupContent)).not.toThrow();

    // Reset all progress.
    await resetAllProgress(page);

    // Verify the previous typing test result is gone.
    await page.goto('/progress');

    await expect(
      page.getByText(/showing your 1 saved typing test/i),
    ).toHaveCount(0);

    // Open Data Management again.
    await openDataManagement(page);

    // Restore the exported backup.
    page.once('dialog', async (dialog) => {
      await dialog.accept();
    });

    await page
      .getByLabel('Choose TypeSeekho backup file')
      .setInputFiles(backupPath);

    // Verify that the saved typing test has been restored.
    await page.goto('/progress');

    await expect(
      page.getByText(/showing your 1 saved typing test/i),
    ).toBeVisible({ timeout: 10_000 });
  });
});
