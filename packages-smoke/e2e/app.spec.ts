import { expect, test } from '@playwright/test';

test('renders the installed packages on the server', async ({ request }) => {
  const response = await request.get('/');
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toMatch(/<bs-root[^>]*>Nebular Works!!!/);
  expect(html).toMatch(/<button[^>]*>Clicks: 0<\/button>/);
});

test('bootstraps the installed packages in the browser', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('bs-root')).toContainText('Nebular Works!!!');
  await expect(page.locator('bs-root')).toHaveAttribute('ng-version', /^21\./);
  await page.getByRole('button', { name: 'Clicks: 0' }).click();
  await expect(page.getByRole('button')).toHaveText('Clicks: 1');
  expect(errors).toEqual([]);
});
