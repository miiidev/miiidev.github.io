import { expect, test, type Page } from '@playwright/test';
import { spoofHardwareGpu } from './helpers';


const watchTypeCaseChunk = (page: Page) => {
  const seen = { requested: false };
  page.on('request', (r) => {
    if (/TypeCase3D-.*\.js$/.test(r.url())) seen.requested = true;
  });
  return seen;
};

test('the skill list is always there, whatever the case looks like', async ({ page }) => {
  await page.goto('/');
  for (const skill of ['Python', 'PyTorch', 'TypeScript', 'Vite']) {
    await expect(page.locator('#toolkit li', { hasText: new RegExp(`^${skill}$`) })).toBeAttached();
  }
});

test('2D case: a block follows the pointer and springs back into its compartment', async ({ page }) => {
  const chunk = watchTypeCaseChunk(page);
  await page.goto('/');
  const block = page.locator('[data-type-case] [data-block]', { hasText: 'PyTorch' });
  await block.scrollIntoViewIfNeeded();
  const box = (await block.boundingBox())!;
  const pointer = { pointerId: 3, pointerType: 'mouse', isPrimary: true };
  await block.dispatchEvent('pointerdown', { ...pointer, clientX: box.x + 10, clientY: box.y + 10 });
  await block.dispatchEvent('pointermove', { ...pointer, clientX: box.x + 70, clientY: box.y + 50 });
  expect(await block.evaluate((el) => el.style.translate)).toBe('60px 40px');
  await expect(block).toHaveAttribute('data-held', '');
  await block.dispatchEvent('pointerup', { ...pointer, clientX: box.x + 70, clientY: box.y + 50 });
  expect(await block.evaluate((el) => el.style.translate)).toBe('');
  await expect(block).not.toHaveAttribute('data-held');
  expect(chunk.requested, 'no 3D type case without a GPU').toBe(false);
});

test('reduced motion: a still case, nothing to pick up', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-type-case]')).toHaveAttribute('data-mode', 'static');
  await expect(page.locator('[data-type-case] [data-cursor]')).toHaveCount(0);
});

test.describe('desktop with a GPU (full tier)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');
  test.describe.configure({ mode: 'serial' });
  test.beforeEach(({ page }) => spoofHardwareGpu(page));

  test('the 3D physics case loads in place of the 2D one and survives a grab and throw', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const chunk = watchTypeCaseChunk(page);
    await page.goto('/');
    await page.locator('#toolkit').scrollIntoViewIfNeeded();
    const canvas = page.locator('[data-type-case-canvas] canvas');
    await expect(canvas).toBeAttached({ timeout: 10_000 });
    await expect(page.locator('[data-type-case]')).toHaveCount(0);
    expect(chunk.requested).toBe(true);
    await expect(page.locator('[data-type-case-canvas]')).toHaveAttribute('aria-hidden', 'true');

    // The drop settles, and the scene stops drawing.
    const wrapper = page.locator('[data-type-case-canvas]');
    await expect(wrapper).toHaveAttribute('data-settled', '', { timeout: 40_000 });

    // Grab a block (centre of the case), drag it: the case reports it held; let go: it settles again.
    const box = (await page.locator('[data-type-case-3d]').boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.55);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.3, { steps: 6 });
    await expect(wrapper).toHaveAttribute('data-held', '');
    await page.mouse.up();
    await expect(wrapper).not.toHaveAttribute('data-held');
    // Generous: in headless runs the GPU is software and shared with parallel tests.
    await expect(wrapper).toHaveAttribute('data-settled', '', { timeout: 40_000 });
    expect(errors).toEqual([]);
  });
});

test.describe('phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only');

  test('the 3D type case is never downloaded', async ({ page }) => {
    const chunk = watchTypeCaseChunk(page);
    await page.goto('/');
    await page.locator('#toolkit').scrollIntoViewIfNeeded();
    await page.waitForLoadState('load');
    expect(chunk.requested).toBe(false);
  });
});
