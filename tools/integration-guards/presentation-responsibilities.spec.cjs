const { test, expect } = require('@playwright/test');
const routeReact = require('./route-react.cjs');

test('responsibilities examples fit narrow screens and remain visible in print', async ({ page }) => {
  await routeReact(page);
  await page.goto('/guidelines/responsibilities.html');
  const groups = page.locator('main > *');
  await expect(groups).toHaveCount(2);
  await expect(page.getByRole('figure')).toBeVisible();
  await expect(page.getByText('Função equivalente')).toHaveCount(2);
  await expect(page.getByLabel('Papéis na oficina')).toBeVisible();
  for (const width of [1024, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const [first, second] = await page
      .locator('.beast-partners > div')
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));
    if (width === 320) expect(second).toBeGreaterThan(first);
    else expect(second).toBe(first);
  }
  await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
  await expect(groups.first()).toBeVisible();
  await expect(groups.last()).toBeVisible();
});
