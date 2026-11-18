import { useSyncExternalStore } from 'react';

/** full: 3D and all motion · flat: 2D motion, no WebGL · calm: no movement (reduced motion). */
export type Tier = 'full' | 'flat' | 'calm';

export interface DeviceTraits {
  reducedMotion: boolean;
  finePointer: boolean;
  /** WebGL2 on real graphics hardware (software rasterisers count as no). */
  webgl2: boolean;
  cores: number;
  /** navigator.deviceMemory; undefined where the browser does not expose it. */
  memoryGb: number | undefined;
  saveData: boolean;
}

const MIN_CORES = 4;
const MIN_MEMORY_GB = 4;

export function detectTier(t: DeviceTraits): Tier {
  if (t.reducedMotion) return 'calm';
  const capable =
    t.finePointer &&
    t.webgl2 &&
    t.cores >= MIN_CORES &&
    (t.memoryGb === undefined || t.memoryGb >= MIN_MEMORY_GB) &&
    !t.saveData;
  return capable ? 'full' : 'flat';
}

/** Software rasterisers (no usable GPU, or a blocklisted one): WebGL works but every frame costs CPU. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export function isSoftwareRenderer(renderer: string): boolean {
  return SOFTWARE_RENDERER.test(renderer);
}

/** Renderer strings that only name the browser, not the GPU (Chromium, Firefox, Safari). */
const GENERIC_RENDERER = /^(webkit webgl|mozilla|apple gpu)$/i;

/**
 * The renderer name: the plain RENDERER string first; only when that is generic, the debug
 * extension's. Read locally to choose 2D or 3D, never sent anywhere. Masked or randomised values
 * (Firefox, Brave) fail open toward 3D, the safe direction.
 */
function rendererName(gl: WebGL2RenderingContext): string {
  const plain = String(gl.getParameter(gl.RENDERER) ?? '');
  if (!GENERIC_RENDERER.test(plain)) return plain;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) ?? plain) : plain;
}

let webgl2Cache: boolean | undefined;
/**
 * WebGL2 on real graphics hardware. Asks the browser to refuse a context that would be slow
 * (failIfMajorPerformanceCaveat), then rejects software rasterisers by renderer name, since some
 * browsers (headless Chromium) still hand out a SwiftShader context.
 */
function hasHardwareWebgl2(): boolean {
  if (webgl2Cache !== undefined) return webgl2Cache;
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    webgl2Cache = !!gl && !isSoftwareRenderer(rendererName(gl));
  } catch {
    webgl2Cache = false;
  } finally {
    // Release the probe context: browsers cap live WebGL contexts (~16 per page).
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return webgl2Cache;
}

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

function readTraits(): DeviceTraits {
  const nav = navigator as NavigatorHints;
  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    finePointer: window.matchMedia('(pointer: fine)').matches,
    webgl2: hasHardwareWebgl2(),
    cores: nav.hardwareConcurrency ?? 1,
    memoryGb: nav.deviceMemory,
    saveData: nav.connection?.saveData ?? false,
  };
}

const QUERIES = ['(prefers-reduced-motion: reduce)', '(pointer: fine)'];

function subscribe(onChange: () => void): () => void {
  const lists = QUERIES.map((q) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener?.('change', onChange));
  return () => lists.forEach((l) => l.removeEventListener?.('change', onChange));
}

const snapshot = (): Tier => detectTier(readTraits());

/** The current motion tier; updates live if the visitor toggles reduced motion or switches input. */
export function useTier(): Tier {
  return useSyncExternalStore(subscribe, snapshot, () => 'calm');
}

const finePointerSnapshot = () => window.matchMedia('(pointer: fine)').matches;

/** Whether the primary pointer is a mouse or trackpad; updates live when the input changes. */
export function useFinePointer(): boolean {
  return useSyncExternalStore(subscribe, finePointerSnapshot, () => false);
}
