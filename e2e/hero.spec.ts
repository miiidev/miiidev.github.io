import { expect, test } from '@playwright/test';

const INK = 'rgb(30, 59, 214)'; // --color-ink (#1e3bd6) in src/index.css

const sortColours = (page: import('@playwright/test').Page) =>
  page.locator('#hero [data-sort]').evaluateAll((sorts) => sorts.map((s) => getComputedStyle(s).color));

test('the name is set and printed in ink, without waiting on the motion chunk', async ({ page }) => {
  let blocked = false;
  await page.route('**/motionFeatures-*.js', (route) => {
    blocked = true;
    return route.abort();
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Ahmad Syahmi' })).toBeAttached();
  await expect.poll(async () => (await sortColours(page)).every((c) => c === INK), { timeout: 4000 }).toBe(true);
  expect(blocked, 'the motion chunk request was intercepted').toBe(true);
});

test('every sort ends upright and in place', async ({ page }) => {
  await page.goto('/');
  await expect
    .poll(() =>
      page
        .locator('#hero [data-sort]')
        .evaluateAll((sorts) => sorts.every((s) => getComputedStyle(s).opacity === '1' && getComputedStyle(s).transform === 'none')),
    )
    .toBe(true);
});

test('reduced motion: the name is printed from the first frame, nothing animates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.composing-stick')).toHaveAttribute('data-play', 'false');
  expect((await sortColours(page)).every((c) => c === INK)).toBe(true);
  const animating = await page.evaluate(() =>
    document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.target?.closest?.('#hero')).length,
  );
  expect(animating).toBe(0);
});

const stickStaysInside = async (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const header = document.getElementById('hero')!;
    const style = getComputedStyle(header);
    const contentRight = header.getBoundingClientRect().right - parseFloat(style.paddingRight);
    // Sampled during the sequence: covers where the sliding knee starts, not only where it rests.
    const parts = ['rail', 'knee-slide'].map((p) => document.querySelector(`[data-stick="${p}"]`)!.getBoundingClientRect().right);
    return Math.max(...parts) <= contentRight + 1;
  });

test('the stick (rail and sliding knee) stays inside the hero while the line is being set', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 6; i++) {
    expect(await stickStaysInside(page), `sample ${i}`).toBe(true);
    await page.waitForTimeout(200);
  }
});

test.describe('narrowest phones (320px)', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('the name and its stick fit, with nothing clipped or pushed sideways', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => stickStaysInside(page)).toBe(true);
    const fits = await page.evaluate(() => {
      const hero = document.getElementById('hero')!.getBoundingClientRect();
      return [...document.querySelectorAll('#hero [data-sort]')].every((s) => s.getBoundingClientRect().right <= hero.right);
    });
    expect(fits).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});

test('the hero paints its largest content quickly (LCP)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(500); // let any later, larger LCP candidate report
  // LCP entries are only exposed to a buffered observer; take the last (largest) candidate.
  const lcp = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          resolve(entries[entries.length - 1]?.startTime ?? Infinity);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      }),
  );
  // Local, unthrottled: a generous ceiling that still catches an LCP blocked by animation or JS.
  expect(lcp).toBeLessThan(1500);
});
