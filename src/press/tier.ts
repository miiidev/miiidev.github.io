import { useSyncExternalStore } from 'react';

/** full: 3D and all motion · flat: 2D motion, no WebGL · calm: no movement (reduced motion). */
export type Tier = 'full' | 'flat' | 'calm';

export interface DeviceTraits {
  reducedMotion: boolean;
  finePointer: boolean;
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

let webgl2Cache: boolean | undefined;
function hasWebgl2(): boolean {
  if (webgl2Cache === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webgl2Cache = !!gl;
      // Release the probe context: browsers cap live WebGL contexts (~16 per page).
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webgl2Cache = false;
    }
  }
  return webgl2Cache;
}

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

function readTraits(): DeviceTraits {
  const nav = navigator as NavigatorHints;
  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    finePointer: window.matchMedia('(pointer: fine)').matches,
    webgl2: hasWebgl2(),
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
