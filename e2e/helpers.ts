import type { Page } from '@playwright/test';

/**
 * Headless Chromium renders WebGL in software (SwiftShader), which the site rightly treats as no
 * GPU. To exercise 3D paths, drop the performance-caveat flag and report a hardware renderer name.
 * Test-only.
 */
export const spoofHardwareGpu = (page: Page) =>
  page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: Record<string, unknown>) {
      const rest = { ...(options ?? {}) };
      delete rest.failIfMajorPerformanceCaveat;
      return getContext.call(this, type as '2d', rest);
    } as typeof getContext;
    const UNMASKED_RENDERER_WEBGL = 0x9246;
    const getParameter = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, p: number) {
      return p === UNMASKED_RENDERER_WEBGL ? 'ANGLE (Test GPU, spoofed for e2e)' : getParameter.call(this, p);
    };
  });
