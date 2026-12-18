const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => new URL(route.request().url()).origin === 'http://127.0.0.1:4174'
    ? route.continue() : route.abort());
  await page.addInitScript(() => {
    let nowMs = 0;
    Object.defineProperty(performance, 'now', { value: () => nowMs });
    window.advanceClock = ms => { nowMs += ms; };
  });
  await page.goto('/guidelines/presentation-timers.html');
  await page.locator('#restart').click();
});

test('switching timers keeps elapsed values and one active view', async ({ page }) => {
  const round = page.locator('#round');
  const panel = page.locator('#panel');
  await expect(round).toBeVisible();
  await expect(panel).toBeHidden();
  await page.evaluate(() => window.advanceClock(5300));
  await expect(round.locator('time').first()).toHaveText('0:05 / 0:30');
  await page.locator('summary').click();
  await page.getByRole('switch').press('Space');
  await expect(round).toBeHidden();
  await expect(panel.locator('time').first()).toHaveText('0:05 / 0:30');
  await expect(panel.locator('.bt-plan strong')).toHaveText('09:00:00 – 09:00:30');
  await panel.getByRole('button', { name: 'Pausar' }).click();
  await page.evaluate(() => window.advanceClock(10000));
  await expect(panel.locator('time').first()).toHaveText('0:05 / 0:30');
  await panel.getByRole('button', { name: 'Retomar' }).click();
  await page.locator('#next').click();
  await expect(panel.locator('time').first()).toHaveText('0:00 / 1:00');
  await expect(panel.locator('time').last()).toHaveText('0:05 / 1:45');
  await panel.getByRole('button', { name: 'Zerar' }).click();
  await expect(panel.locator('time').last()).toHaveText('0:00 / 1:45');
});

test('overtime, visibility and print do not affect the clock', async ({ page }) => {
  await page.locator('#visibility').click();
  await page.evaluate(() => window.advanceClock(35200));
  await page.locator('#visibility').click();
  await expect(page.locator('#round time').first()).toHaveText('0:30 +0:05');
  await expect(page.locator('#round')).toHaveAttribute('data-state', 'over');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#round')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.locator('#previous').click();
  await expect(page.locator('#round')).toBeHidden();
  await page.evaluate(() => window.advanceClock(30000));
  await page.locator('#next').click();
  await expect(page.locator('#round time').last()).toHaveText('0:35 / 1:45');
});

test('the advanced panel wraps below the slide at a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('summary').click();
  await page.getByRole('switch').check();
  const frame = await page.locator('article section').boundingBox();
  const panel = await page.locator('#panel').boundingBox();
  expect(panel.y).toBeGreaterThanOrEqual(frame.y + frame.height - 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
