const { test, expect } = require('@playwright/test');
const path = require('node:path');

test.beforeEach(async ({ page }) => {
  for (const name of ['react', 'react-dom']) {
    await page.route('https://unpkg.com/' + name + '@18.3.1/**', route => route.fulfill({
      contentType: 'application/javascript', path: path.join(__dirname, 'node_modules', name, 'umd', name + '.development.js'),
    }));
  }
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/guidelines/presentation.html');
});

test('links and commands share geometry and retain native actions and keyboard focus', async ({ page }) => {
  const controls = page.locator('header .beast-control');
  await expect(controls).toHaveCount(7);
  const styles = await controls.evaluateAll(items => items.map(item => {
    const s = getComputedStyle(item);
    return [s.height, s.padding, s.borderRadius, s.font, s.borderWidth].join('|');
  }));
  expect(new Set(styles).size).toBe(1);
  await page.keyboard.press('Tab');
  const internal = page.getByRole('link', { name: 'Interna Contexto' });
  await expect(internal).toBeFocused();
  await expect(internal).toHaveCSS('outline-style','solid');
  await page.keyboard.press('Enter');
  await expect(internal).toHaveAttribute('aria-current','page');
  const notes = page.getByRole('button',{name:'Notas'});
  await notes.focus();
  await page.keyboard.press('Space');
  await expect(notes).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#notes')).toBeVisible();
  await page.getByRole('button',{name:'Fixar'}).click();
  await expect(page.locator('header')).toHaveCSS('position','sticky');
  await page.getByRole('button',{name:'Atual'}).click();
  await expect(page.getByText('Resultados disponíveis')).toBeVisible();
});

test('source precedes the incoming connector and destination at each step', async ({ page }) => {
  const nodes = page.locator('.beast-flow .beast-flow-node');
  const paths = page.locator('.beast-connector path');
  await expect(nodes.first()).toHaveCSS('opacity','1');
  await expect(nodes.nth(1)).toBeHidden();
  await expect(paths.first()).toBeHidden();
  await page.locator('.motion-stage').focus();
  await page.keyboard.press('PageDown');
  await expect(paths.first()).toHaveCSS('animation-name','beast-draw');
  const timing = await nodes.nth(1).evaluate(node => ({
    delay:parseFloat(getComputedStyle(node).animationDelay),
    draw:parseFloat(getComputedStyle(node.previousElementSibling.querySelector('path')).animationDuration),
  }));
  expect(timing.draw).toBeGreaterThan(0);
  expect(timing.delay).toEqual(timing.draw);
  await expect(nodes.nth(2)).toBeHidden();
  await page.keyboard.press('PageDown');
  await expect(paths.last()).toBeVisible();
  await page.keyboard.press('PageUp');
  await expect(nodes.nth(2)).toBeHidden();
});

test('small screen and reduced motion preserve steps and readable results', async ({ page }) => {
  await page.setViewportSize({width:320,height:700});
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.beast-flow')).toHaveCSS('flex-direction','column');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.locator('.beast-collect')).toHaveCSS('animation-name','none');
  await page.getByRole('button',{name:'Próxima'}).click();
  await expect(page.locator('.beast-scan')).toHaveCSS('animation-name','none');
  await expect(page.locator('.beast-flow .beast-flow-node').nth(1)).toHaveCSS('opacity','1');
  await expect(page.locator('.beast-flow .beast-flow-node').last()).toBeHidden();
});

test('changing the selected milestone restarts collection, then processes once', async ({ page }) => {
  const pilot = page.getByRole('button',{name:'Piloto'});
  await pilot.click();
  await expect(page.locator('.beast-evidence')).toHaveAttribute('data-phase','collect');
  await pilot.press('ArrowRight');
  const current = page.getByRole('button',{name:'Atual'});
  await expect(current).toBeFocused();
  await expect(current).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.beast-evidence')).toHaveAttribute('data-phase','process');
  await expect(page.locator('.beast-evidence')).toHaveAttribute('data-phase','ready');
  await page.emulateMedia({reducedMotion:'reduce'});
  await current.press('Home');
  await expect(page.getByText('Primeiro registro')).toBeVisible();
  await expect(page.locator('.beast-evidence')).not.toHaveAttribute('data-phase', /.+/);
});

test('automatic sequence, replay, and fullscreen are available from the gallery', async ({ page }) => {
  await page.getByRole('button',{name:'Etapas'}).click();
  const nodes = page.locator('.beast-flow .beast-flow-node').filter({hasText:'Processamento'});
  const nodeDelay = await nodes.evaluate(el => parseFloat(getComputedStyle(el).animationDelay));
  const nextArrowDelay = await page.locator('.beast-connector path').last().evaluate(el => parseFloat(getComputedStyle(el).animationDelay));
  expect(nextArrowDelay).toBeGreaterThan(nodeDelay);
  await page.getByRole('button',{name:'Repetir'}).click();
  await expect(page.locator('.beast-connector path').first()).toHaveCSS('animation-name','beast-draw');
  const full = page.getByRole('button',{name:'Tela cheia'});
  await full.click();
  await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);
  await full.click();
  await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(false);
});

test('layer selection hides inactive artwork and keeps manual control', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.install();
  const second = page.getByRole('button',{name:'Área B'});
  await page.clock.fastForward(5000);
  await expect(page.getByRole('img',{name:'Área A'})).toBeVisible();
  await second.click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.clock.fastForward(5000);
  await expect(page.getByRole('img',{name:'Área B'})).toBeVisible();
  await expect(page.getByRole('img',{name:'Área A'})).toHaveCount(0);
});
