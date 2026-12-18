const { test, expect } = require('@playwright/test');
const routeReact = require('./route-react.cjs');

test('matrices examples fit narrow screens and remain visible in print', async ({ page }) => {
  await routeReact(page);
  await page.goto('/guidelines/matrices.html');
  const groups = page.locator('main > *');
  await expect(groups).toHaveCount(2);
  await expect(page.getByRole('table', { name: 'Empréstimos na biblioteca' })).toBeVisible();
  await expect(page.getByRole('columnheader')).toHaveCount(7);
  await expect(page.getByRole('rowheader')).toHaveCount(6);
  for (const width of [1024, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.locator('table').first()).toHaveCSS('table-layout', 'fixed');
  }
  await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
  await expect(groups.first()).toBeVisible();
  await expect(groups.last()).toBeVisible();
});
