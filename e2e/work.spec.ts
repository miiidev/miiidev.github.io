import { expect, test, type Page } from '@playwright/test';

const dialog = (page: Page) => page.locator('dialog.proof-dialog');
const sheetOpacity = (page: Page, slug: string) =>
  page.locator(`[data-forme="${slug}"] .proof-sheet`).evaluate((el) => Number(getComputedStyle(el).opacity));

test.describe('desktop: pinned formes', () => {
  test.skip(({ isMobile }) => isMobile, 'pinned on wide screens only');

  test('scrolling through a forme sets, inks and pulls its proof sheet', async ({ page }) => {
    await page.goto('/');
    const forme = page.locator('[data-forme="rikugan"]');
    const { top, height } = await forme.evaluate((el: HTMLElement) => ({
      top: el.getBoundingClientRect().top + scrollY,
      height: el.offsetHeight,
    }));
    expect(height).toBeGreaterThan(900); // pinned: taller than the viewport

    await page.evaluate((y) => scrollTo(0, y), top);
    await expect.poll(() => sheetOpacity(page, 'rikugan')).toBeLessThan(0.5);

    await page.evaluate((y) => scrollTo(0, y), top + (height - 900) * 0.75);
    await expect.poll(() => sheetOpacity(page, 'rikugan')).toBe(1);
    const title = await page.locator('#rikugan-title').evaluate((el) => getComputedStyle(el).color);
    expect(title).toBe('rgb(30, 59, 214)'); // inked: --color-ink
  });
});

test('opens a proof: focus moves in, the address names it, the page holds still', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Read the proof: rikugan' });
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  await expect(dialog(page)).toBeVisible();
  await expect(page).toHaveURL(/#work\/rikugan$/);
  await expect(page.getByRole('button', { name: 'Close the proof' })).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: 'rikugan' })).toBeVisible();

  // Visitor input does not scroll the page behind the proof (scripts still could; that is fine).
  // First let any glide from scrolling the button into view come to rest.
  // Under load a glide can pause between samples, so require three steady readings in a row.
  let last = -1;
  let steady = 0;
  await expect
    .poll(
      async () => {
        const now = await page.evaluate(() => scrollY);
        steady = now === last ? steady + 1 : 0;
        last = now;
        return steady >= 3;
      },
      { intervals: [250], timeout: 10_000 },
    )
    .toBe(true);
  const before = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test('a double click opens the proof once: closing it does not reopen it', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Read the proof: rikugan' });
  await opener.scrollIntoViewIfNeeded();
  await opener.dblclick();
  await expect(dialog(page)).toBeVisible();
  await page.getByRole('button', { name: 'Close the proof' }).click();
  await expect(dialog(page)).toBeHidden();
  await page.waitForTimeout(400);
  await expect(dialog(page)).toBeHidden();
  await expect(page).not.toHaveURL(/#work\//);
});

test('a malformed proof address loads the page normally', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#work/%E0');
  await expect(page.getByRole('heading', { level: 1, name: 'Ahmad Syahmi' })).toBeAttached();
  await expect(dialog(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test('Escape closes the proof and returns focus to the button that opened it', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Read the proof: autoteambuild' });
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(page).not.toHaveURL(/#work\//);
  await expect(opener).toBeFocused();
});

test('the browser Back button closes the proof', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Read the proof: lawcator' });
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  await expect(dialog(page)).toBeVisible();
  await page.goBack();
  await expect(dialog(page)).toBeHidden();
});

test('a deep link opens the proof; closing it lands on Work, still on the site', async ({ page }) => {
  await page.goto('/#work/lawcator');
  await expect(dialog(page)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'LAWCATOR' })).toBeVisible();
  await page.getByRole('button', { name: 'Close the proof' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator('#work')).toBeInViewport();
  // No opener to return to: focus lands on the Work section.
  await expect(page.locator('#work')).toBeFocused();
});

test.describe('phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'touch sheet');

  test('the proof is a full-screen sheet that swipes down to close', async ({ page }) => {
    await page.goto('/');
    const opener = page.getByRole('button', { name: 'Read the proof: rikugan' });
    await opener.scrollIntoViewIfNeeded();
    await opener.click();
    const panel = page.locator('.proof-panel');
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(box.width).toBeCloseTo(viewport.width, 0);

    // A touch drag down the handle, as synthetic pointer events (Playwright has no touch-drag API,
    // so touch-action and pointer capture are not exercised here).
    const handle = page.locator('.proof-handle');
    const { x, y } = (await handle.boundingBox())!;
    const touch = { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x + 20 };
    await handle.dispatchEvent('pointerdown', { ...touch, clientY: y + 10 });
    for (const dy of [60, 120, 180, 230]) await handle.dispatchEvent('pointermove', { ...touch, clientY: y + 10 + dy });
    await handle.dispatchEvent('pointerup', { ...touch, clientY: y + 240 });
    await expect(dialog(page)).toBeHidden();
  });
});

test('reduced motion: every forme is shown finished, nothing pins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const slug of ['autoteambuild', 'rikugan', 'lawcator']) {
    expect(await sheetOpacity(page, slug)).toBe(1);
    const tall = await page.locator(`[data-forme="${slug}"]`).evaluate((el: HTMLElement) => el.offsetHeight > innerHeight * 1.5);
    expect(tall).toBe(false);
  }
});
