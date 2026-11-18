import { expect, test } from '@playwright/test';

test('a heading below the fold is armed, then set when scrolled to, keeping its name', async ({ page }) => {
  await page.goto('/');
  const story = page.locator('#story-heading');
  await expect(story).toHaveAttribute('data-state', 'armed');
  await expect(page.getByRole('heading', { level: 2, name: 'Story' })).toBeAttached();

  await story.scrollIntoViewIfNeeded();
  await expect(story).toHaveAttribute('data-state', 'set');
  await expect
    .poll(() =>
      story
        .locator('[data-sort]')
        .evaluateAll((sorts) =>
          sorts.every((s) => getComputedStyle(s).opacity === '1' && getComputedStyle(s).transform === 'none'),
        ),
    )
    .toBe(true);
  // The section is still named by the real text, not the decorative sorts.
  await expect(page.getByRole('region', { name: 'Story', exact: true })).toBeAttached();
});

test('copying a set heading copies its text once', async ({ page }) => {
  await page.goto('/#story');
  const copied = await page.locator('#story-heading').evaluate((h) => {
    const range = document.createRange();
    range.selectNodeContents(h);
    const selection = getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    return selection.toString().replace(/\s+/g, ' ').trim();
  });
  expect(copied).toBe('Story');
});

test('a deep link lands on a heading that is already set, never hidden', async ({ page }) => {
  await page.goto('/#toolkit');
  const toolkit = page.locator('#toolkit-heading');
  await expect(toolkit).toBeInViewport();
  await expect(toolkit).not.toHaveAttribute('data-state', 'armed');
});

test('reduced motion: nothing is armed and every letter is in place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const id of ['work', 'story', 'toolkit', 'contact']) {
    await expect(page.locator(`#${id}-heading`)).toHaveAttribute('data-state', 'static');
  }
  await expect(page.locator('.press-cursor')).toHaveCount(0);
});

test('setting headings causes no layout shift', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
        if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  for (const id of ['work', 'story', 'toolkit', 'contact']) {
    const heading = page.locator(`#${id}-heading`);
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).not.toHaveAttribute('data-state', 'armed');
  }
  // Let the last lock spring finish before reading the total.
  // Time-based animations only: scroll-driven ones (Work) always count as running.
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length))
    .toBe(0);
  const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
  expect(cls).toBeLessThan(0.05);
});

test.describe('desktop cursor', () => {
  test.skip(({ isMobile }) => isMobile, 'fine pointer only');

  test('follows the mouse and becomes a caret over links', async ({ page }) => {
    await page.goto('/');
    // Measure the link only after the web fonts swap in, or it moves out from under the mouse.
    await page.evaluate(() => document.fonts.ready);
    const cursor = page.locator('.press-cursor');
    await expect(cursor).toHaveAttribute('data-visible', 'false');

    await page.mouse.move(700, 600);
    await expect(cursor).toHaveAttribute('data-visible', 'true');
    await expect(cursor).toHaveAttribute('data-mode', 'rest');

    const link = page.getByRole('link', { name: 'See the work' });
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    await expect(cursor).toHaveAttribute('data-mode', 'caret');
    // The native cursor is never hidden.
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe('none');
  });
});

test.describe('touch', () => {
  test.skip(({ isMobile }) => !isMobile, 'touch only');

  test('has no follower cursor', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.press-cursor')).toHaveCount(0);
  });
});
