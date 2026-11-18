import { expect, test } from '@playwright/test';

const watchChunk = (page: import('@playwright/test').Page) => {
  const requested = { stillLife: false };
  page.on('request', (req) => {
    if (/StillLife-.*\.js$/.test(req.url())) requested.stillLife = true;
  });
  return requested;
};

/**
 * Headless Chromium renders WebGL in software (SwiftShader), which the site rightly treats as no
 * GPU (renderer name check). To exercise the 3D path, drop the performance-caveat flag and report
 * a hardware renderer name. Test-only.
 */
const spoofHardwareGpu = (page: import('@playwright/test').Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: Record<string, unknown>) {
      const rest = { ...(options ?? {}) };
      delete rest.failIfMajorPerformanceCaveat;
      return original.call(this, type as '2d', rest);
    } as typeof original;
    // ...and report a hardware renderer name instead of SwiftShader.
    const UNMASKED_RENDERER_WEBGL = 0x9246;
    const getParameter = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, p: number) {
      return p === UNMASKED_RENDERER_WEBGL ? 'ANGLE (Test GPU, spoofed for e2e)' : getParameter.call(this, p);
    };
  });

test.describe('desktop with a software renderer (no usable GPU)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('gets the flat tier: no still life, and its chunk is never downloaded', async ({ page }) => {
    const chunk = watchChunk(page);
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page.locator('[data-hero-art]')).toHaveCount(0);
    expect(chunk.stillLife).toBe(false);
  });
});

test.describe('desktop (full tier)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');
  // Software-rendered WebGL is CPU-heavy; keep these from starving each other.
  test.describe.configure({ mode: 'serial' });
  test.beforeEach(({ page }) => spoofHardwareGpu(page));

  test('renders the 3D still life beside the hero text, decorative and error-free', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const chunk = watchChunk(page);
    await page.goto('/');
    const art = page.locator('[data-still-life]');
    await expect(art.locator('canvas')).toBeAttached({ timeout: 10_000 });
    await expect(art).toHaveAttribute('aria-hidden', 'true');
    // Nothing on the canvas can be dragged, so it promises no grab cursor.
    await expect(art).not.toHaveAttribute('data-cursor');
    expect(chunk.stillLife).toBe(true);
    expect(errors).toEqual([]);
  });

  test('actually draws the stick (the slot is not blank once the sequence settles)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-still-life] canvas')).toBeAttached({ timeout: 10_000 });
    await page.waitForTimeout(2500);
    const slot = (await page.locator('[data-hero-art]').boundingBox())!;
    const art = await page.screenshot({ clip: slot });
    // The same-sized patch of plain ground below the hero is the "blank" reference.
    const blank = await page.screenshot({ clip: { ...slot, y: 0, x: 0, height: 40, width: slot.width } });
    const artBlank = await page.screenshot({ clip: { ...slot, height: 40 } });
    expect(art.length).toBeGreaterThan(artBlank.length * 2);
    expect(blank.length).toBeLessThan(art.length);
  });

  test('its slot is reserved up front, so loading the canvas shifts nothing', async ({ page }) => {
    await page.goto('/');
    const slot = page.locator('[data-hero-art]');
    const before = await slot.boundingBox();
    await expect(page.locator('[data-still-life] canvas')).toBeAttached({ timeout: 10_000 });
    const after = await slot.boundingBox();
    expect(after).toEqual(before);
  });

  test('reduced motion: no still life, and its chunk is never downloaded', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const chunk = watchChunk(page);
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page.locator('[data-hero-art]')).toHaveCount(0);
    expect(chunk.stillLife).toBe(false);
  });
});

test.describe('phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only');

  test('no still life, and the 3D chunk is never downloaded', async ({ page }) => {
    const chunk = watchChunk(page);
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page.locator('[data-hero-art]')).toHaveCount(0);
    expect(chunk.stillLife).toBe(false);
  });
});
