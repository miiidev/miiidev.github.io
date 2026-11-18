import { expect, test, type Page } from '@playwright/test';

const slugsSettled = (page: Page) =>
  page
    .locator('#story .slug')
    .evaluateAll((slugs) =>
      slugs.every((s) => {
        const { opacity, translate } = getComputedStyle(s);
        return opacity === '1' && (translate === 'none' || translate === '0px');
      }),
    );

/** How far down the rail the ink slug sits: 0 at the head, 1 at the foot. */
const inkProgress = (page: Page) =>
  page.locator('[data-galley-ink]').evaluate((el: HTMLElement) => {
    const rail = el.parentElement!.getBoundingClientRect();
    const slug = el.getBoundingClientRect();
    return Math.round(((slug.top - rail.top) / (rail.height - slug.height)) * 100) / 100;
  });

test('every line locks against the rail once scrolled into view, and the ink slug ends at the foot of the rail', async ({ page }) => {
  await page.goto('/');
  const story = page.locator('#story');
  const { top, height } = await story.evaluate((el: HTMLElement) => ({ top: el.getBoundingClientRect().top + scrollY, height: el.offsetHeight }));
  // With the galley centred on screen, the ink slug is about halfway down: it tracks the reader.
  await page.locator('.galley').evaluate((g: HTMLElement) => {
    const box = g.getBoundingClientRect();
    scrollTo(0, box.top + scrollY + box.height / 2 - innerHeight / 2);
  });
  await expect.poll(() => inkProgress(page)).toBeGreaterThan(0.2);
  expect(await inkProgress(page)).toBeLessThan(0.8);
  await page.evaluate((to) => scrollTo(0, to), top + height);
  await expect.poll(() => slugsSettled(page)).toBe(true);
  await expect.poll(() => inkProgress(page)).toBe(1);
});

test('a line still below the fold waits off its mark (it has not been set yet)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'measured on the desktop layout');
  await page.goto('/');
  const last = page.locator('#story .slug').last();
  const { opacity, translate } = await last.evaluate((el) => ({
    opacity: Number(getComputedStyle(el).opacity),
    translate: getComputedStyle(el).translate,
  }));
  expect(opacity).toBeLessThan(0.5);
  expect(translate).not.toBe('0px');
  // ...and the ink slug still waits at the head of the rail.
  expect(await inkProgress(page)).toBe(0);
});

test('reduced motion: every line set and the ink slug at the foot from the start', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await slugsSettled(page)).toBe(true);
  expect(await inkProgress(page)).toBe(1);
});

test.describe('narrowest phones (320px)', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('the galley fits without sideways scroll', async ({ page }) => {
    await page.goto('/');
    await page.locator('#story').scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});
