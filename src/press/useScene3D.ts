import { useSyncExternalStore } from 'react';
import { useTier } from './tier';
import { shouldRenderStillLife } from '../three/layout';

const WIDE = '(min-width: 64rem)';

const subscribeWide = (cb: () => void) => {
  const list = window.matchMedia(WIDE);
  list.addEventListener?.('change', cb);
  return () => list.removeEventListener?.('change', cb);
};

/** Whether 3D scenes render: full tier on a wide screen. Live; shared by the hero and the toolkit. */
export function useScene3D(): boolean {
  const tier = useTier();
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  return shouldRenderStillLife(tier, wide);
}
