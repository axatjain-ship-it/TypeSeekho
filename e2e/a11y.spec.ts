
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/learn',
  '/learn/1',
  '/practice',
  '/play',
  '/test',
  '/progress',
];

test.describe('Accessibility Audit - WCAG 2.2 AA', () => {
  for (const route of routes) {
    test(`should have no critical or serious accessibility violations on ${route}`, async ({
      page,
    }) => {
      await page.goto(route);

      // Ensure the page has rendered before running the audit.
      await expect(page.locator('body')).toBeVisible();

      const accessibilityScan = await new AxeBuilder({ page })
        .withTags([
          'wcag2a',
          'wcag2aa',
          'wcag21a',
          'wcag21aa',
          'wcag22aa',
        ])
        .analyze();

      const seriousViolations = accessibilityScan.violations.filter(
        (violation) =>
          violation.impact === 'critical' ||
          violation.impact === 'serious',
      );

      if (seriousViolations.length > 0) {
        console.error(
          `Accessibility violations found on ${route}:`,
          JSON.stringify(
            seriousViolations.map((violation) => ({
              id: violation.id,
              impact: violation.impact,
              description: violation.description,
              help: violation.help,
              helpUrl: violation.helpUrl,
              affectedElements: violation.nodes.map((node) => ({
                target: node.target,
                summary: node.failureSummary,
              })),
            })),
            null,
            2,
          ),
        );
      }

      expect(
        seriousViolations,
        `Critical or serious accessibility violations found on ${route}`,
      ).toHaveLength(0);
    });
  }
});
