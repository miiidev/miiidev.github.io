import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

/** Budgets for the first load (gzip). The 3D and motion chunks load later, only where they are used. */
const BUDGET = { initialJsKb: 110, initialCssKb: 14 };
const DIST = resolve(process.cwd(), 'dist');

const gzipKb = (file: string) => gzipSync(readFileSync(resolve(DIST, file.replace(/^\//, '')))).length / 1024;

/** Every script and stylesheet the HTML loads or preloads up front. */
function initialAssets(htmlFile: string) {
  const html = readFileSync(resolve(DIST, htmlFile), 'utf8');
  const urls = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
  return { js: urls.filter((u) => u.endsWith('.js')), css: urls.filter((u) => u.endsWith('.css')) };
}

test.describe('budgets', () => {
  test.skip(({ isMobile }) => isMobile, 'build output is the same for every device');

  test('the first load stays within budget, and never includes the 3D or motion code', () => {
    const { js, css } = initialAssets('index.html');
    const jsKb = js.reduce((sum, f) => sum + gzipKb(f), 0);
    const cssKb = css.reduce((sum, f) => sum + gzipKb(f), 0);
    expect(jsKb, `initial JS ${jsKb.toFixed(1)} kB gzip`).toBeLessThanOrEqual(BUDGET.initialJsKb);
    expect(cssKb, `initial CSS ${cssKb.toFixed(1)} kB gzip`).toBeLessThanOrEqual(BUDGET.initialCssKb);
    expect(js.some((f) => /scene-|StillLife-|TypeCase3D-|motionFeatures-/.test(f))).toBe(false);
  });

  test('the résumé loads no 3D or motion code either', () => {
    const { js } = initialAssets('resume/index.html');
    expect(js.some((f) => /scene-|StillLife-|TypeCase3D-|motionFeatures-/.test(f))).toBe(false);
  });
});

test('first view: the largest paint comes quickly and nothing shifts', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number; __lcp: number };
    w.__cls = 0;
    w.__lcp = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!e.hadRecentInput) w.__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1);
      if (last) w.__lcp = last.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  const { cls, lcp } = await page.evaluate(() => {
    const w = window as unknown as { __cls: number; __lcp: number };
    return { cls: w.__cls, lcp: w.__lcp };
  });
  // Local preview, no throttling: these catch regressions, they are not field numbers.
  expect(cls, `CLS ${cls.toFixed(3)}`).toBeLessThan(0.1);
  expect(lcp, `LCP ${Math.round(lcp)} ms`).toBeLessThan(2500);
});
