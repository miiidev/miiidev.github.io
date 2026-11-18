import { expect, test } from '@playwright/test';

let pageErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test.afterEach(() => {
  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('shows the name as the page heading on first paint', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Ahmad Syahmi' })).toBeVisible();
});

test('never scrolls sideways', async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('nav jumps to every section, including the last, and marks it current', async ({ page }) => {
  // Role queries skip display:none, so this is the one nav visible at this viewport.
  const nav = page.getByRole('navigation', { name: 'Primary' });
  const stops = [['Work', 'work'], ['Story', 'story'], ['Toolkit', 'toolkit'], ['Talk', 'contact']] as const;
  for (const [label, id] of stops) {
    const link = nav.getByRole('link', { name: label, exact: true });
    await link.click();
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  }
});

test('the mouse wheel reaches the very bottom of the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'wheel input');
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(700, 450);
  await expect
    .poll(
      async () => {
        await page.mouse.wheel(0, 2000);
        return page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2);
      },
      { timeout: 15_000 },
    )
    .toBe(true);
  await expect(page.getByRole('link', { name: 'GitHub, opens in a new tab' })).toBeInViewport();
});

test('jumped-to headings are not hidden under the nav', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Primary' });
  await nav.getByRole('link', { name: 'Story', exact: true }).click();
  const heading = page.getByRole('heading', { level: 2, name: 'Story' });
  await expect(heading).toBeInViewport();
  const [navBox, headingBox] = await Promise.all([nav.boundingBox(), heading.boundingBox()]);
  const overlaps =
    navBox && headingBox && headingBox.y < navBox.y + navBox.height && headingBox.y + headingBox.height > navBox.y;
  expect(overlaps).toBeFalsy();
});

test('skip link is the first stop and moves focus into the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard flow');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const inMain = await page.evaluate(() => document.querySelector('main')?.contains(document.activeElement));
  expect(inMain).toBe(true);
});

test('self-hosts its faces (no third-party font requests)', async ({ page }) => {
  const fontHosts = new Set<string>();
  page.on('request', (req) => {
    if (req.resourceType() === 'font') fontHosts.add(new URL(req.url()).host);
  });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  expect([...fontHosts].every((host) => host.startsWith('localhost'))).toBe(true);
  expect(await page.evaluate(() => document.fonts.check('800 48px "Bricolage Grotesque Variable"'))).toBe(true);
});

test('project screenshots load', async ({ page }) => {
  // The named screenshots (the greyed ink-cover copies are decorative duplicates).
  const shots = page.locator('#work img[alt$="screenshot"]');
  await expect(shots).toHaveCount(3);
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded();
    await expect.poll(() => shot.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
});
