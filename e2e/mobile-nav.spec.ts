
import { expect, test } from '@playwright/test';

test('shows mobile navigation below 768px and navigates between routes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const mobileNavigation = page.getByRole('navigation', {
    name: 'Mobile navigation',
  });

  await expect(mobileNavigation).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Primary navigation' }),
  ).toBeHidden();

  await mobileNavigation.getByRole('link', { name: 'Learn' }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(
    mobileNavigation.getByRole('link', { name: 'Learn' }),
  ).toHaveAttribute('aria-current', 'page');

  await mobileNavigation.getByRole('link', { name: 'Practice' }).click();
  await expect(page).toHaveURL(/\/practice$/);

  await mobileNavigation.getByRole('link', { name: 'Play' }).click();
  await expect(page).toHaveURL(/\/play$/);
});

test('shows desktop navigation and hides mobile navigation at 768px and above', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');

  await expect(
    page.getByRole('navigation', { name: 'Primary navigation' }),
  ).toBeVisible();

  await expect(
    page.getByRole('navigation', { name: 'Mobile navigation' }),
  ).toBeHidden();
});
