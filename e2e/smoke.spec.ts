import { expect, test } from '@playwright/test';

let pageErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
});

test.afterEach(() => {
  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('names the page after Ahmad', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Ahmad Syahmi' })).toBeAttached();
});

test('never scrolls sideways', async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('header brand, nav, and theme toggle never overlap', async ({ page, isMobile }) => {
  const brand = await page.locator('.brand').boundingBox();
  const nav = await page.locator('.primary-nav').boundingBox();
  const toggle = await page.locator('.theme-toggle').boundingBox();
  const resume = await page.locator('.primary-nav a[href="resume/"]').boundingBox();

  expect(brand).not.toBeNull();
  expect(nav).not.toBeNull();
  expect(toggle).not.toBeNull();
  expect(resume).not.toBeNull();

  // Brand and theme toggle must never collide
  expect(brand!.x + brand!.width).toBeLessThan(toggle!.x);

  if (isMobile) {
    // Mobile bottom dock sits near the bottom of the viewport, well below the top header
    expect(nav!.y).toBeGreaterThan(toggle!.y + toggle!.height + 200);
  } else {
    // Desktop nav sits cleanly between brand and header actions
    expect(brand!.x + brand!.width).toBeLessThanOrEqual(nav!.x);
    expect(nav!.x + nav!.width).toBeLessThanOrEqual(toggle!.x);
  }
});

test('nav jumps to every section', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Primary' });
  const stops = [
    ['About', 'about', 'Software that sees, learns and holds up'],
    ['Work', 'work', 'Selected work'],
    ['Toolkit', 'toolkit', 'What I build with'],
    ['Contact', 'contact', 'Get in touch'],
  ] as const;
  for (const [label, id, heading] of stops) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeInViewport();
  }
});

test('the mouse wheel reaches the very bottom of the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'wheel input');
  await page.mouse.move(700, 450);
  await expect
    .poll(
      async () => {
        await page.mouse.wheel(0, 2500);
        return page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2);
      },
      { timeout: 20_000 },
    )
    .toBe(true);
});

test('skip link is the first stop and moves focus into the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard flow');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const inMain = await page.evaluate(() => document.querySelector('main')?.contains(document.activeElement));
  expect(inMain).toBe(true);
});

test('a project opens as a case study with a deep link, and Back closes it', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work', exact: true }).click();
  await page.getByRole('button', { name: 'rikugan' }).click();
  const dialog = page.getByRole('dialog', { name: 'rikugan' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/#work\/rikugan$/);
  await expect(dialog.getByRole('img', { name: 'rikugan screenshot' })).toBeVisible();
  await page.goBack();
  await expect(dialog).toBeHidden();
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
  expect(await page.evaluate(() => document.fonts.check('400 16px "DM Sans Variable"'))).toBe(true);
});

test('the featured project in the hero opens its case study', async ({ page }) => {
  await page.getByRole('link', { name: /Featured/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL(/#work\/[a-z]+$/);
});

test('scroll reveals finish: every section is fully shown once scrolled to', async ({ page }) => {
  for (const id of ['work', 'about', 'toolkit', 'contact']) {
    const head = page.locator(`#${id} .section-head, #${id} .contact-panel`).first();
    await head.scrollIntoViewIfNeeded();
    await expect(head).toHaveCSS('opacity', '1');
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows everything at once: no hidden reveals, a still skills band, lit words', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.project-card').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('.word').first()).not.toHaveAttribute('style', /opacity/);
    const before = await page.locator('.marquee-track').evaluate((el) => el.style.transform);
    await page.waitForTimeout(500);
    expect(await page.locator('.marquee-track').evaluate((el) => el.style.transform)).toBe(before);
  });
});

test.describe('case study dialog', () => {
  test('Close goes back exactly one step, to where the reader was', async ({ page }) => {
    await page.goto('/#work');
    await page.getByRole('button', { name: 'LAWCATOR' }).click();
    await expect(page).toHaveURL(/#work\/lawcator$/);
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#work$/);
  });

  test('Back closes it and returns focus to the card', async ({ page }) => {
    await page.getByRole('button', { name: 'LAWCATOR' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('button', { name: 'LAWCATOR' })).toBeFocused();
  });

  test('the mouse wheel scrolls a long case study', async ({ page, isMobile }) => {
    test.skip(isMobile, 'wheel input');
    await page.setViewportSize({ width: 1440, height: 700 });
    await page.getByRole('button', { name: 'LAWCATOR' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect.poll(async () => {
      await page.mouse.wheel(0, 400);
      return dialog.evaluate((d) => d.scrollTop);
    }).toBeGreaterThan(0);
  });

  test('closing a case study opened from the hero keeps the reader at the hero', async ({ page }) => {
    await page.getByRole('link', { name: /Featured/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    const where = await page.evaluate(() => ({ y: scrollY, hash: location.hash, active: document.activeElement?.className }));
    await expect(page.getByRole('heading', { level: 1 }), JSON.stringify(where)).toBeInViewport();
  });
});

test('the skills band holds still until the page scrolls', async ({ page }) => {
  const track = page.locator('.marquee-track');
  await page.waitForTimeout(800);
  const a = await track.evaluate((el) => el.style.transform);
  await page.waitForTimeout(600);
  expect(await track.evaluate((el) => el.style.transform)).toBe(a);
});

test.describe('milestone timeline', () => {
  const state = (page: import('@playwright/test').Page) =>
    page.locator('.timeline').evaluate((el) => ({
      fill: Number(el.style.getPropertyValue('--fill') || 0),
      reached: el.querySelectorAll('.milestone[data-reached]').length,
      total: el.querySelectorAll('.milestone').length,
    }));

  test('draws with the scroll and lights every milestone by the end', async ({ page }) => {
    const timeline = page.locator('.timeline');
    await timeline.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const el = document.querySelector('.timeline') as HTMLElement;
      scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.5);
    });
    await expect.poll(async () => (await state(page)).reached).toBeGreaterThan(0);
    const early = await state(page);
    expect(early.fill).toBeLessThan(1);

    await page.evaluate(() => {
      const el = document.querySelector('.timeline') as HTMLElement;
      scrollTo(0, el.getBoundingClientRect().bottom + scrollY);
    });
    await expect.poll(async () => (await state(page)).fill).toBe(1);
    const late = await state(page);
    expect(late.reached).toBe(late.total);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('is drawn in full from the start', async ({ page }) => {
      await page.goto('/');
      await expect.poll(async () => (await state(page)).fill).toBe(1);
      const s = await state(page);
      expect(s.reached).toBe(s.total);
    });
  });
});
