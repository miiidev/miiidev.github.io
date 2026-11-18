import { useSyncExternalStore } from 'react';
import { useTier } from '../../press/tier';
import { shouldRenderStillLife } from '../../three/layout';

const WIDE = '(min-width: 64rem)';

const subscribeWide = (cb: () => void) => {
  const list = window.matchMedia(WIDE);
  list.addEventListener?.('change', cb);
  return () => list.removeEventListener?.('change', cb);
};

/** Whether the hero shows its 3D still life: full tier on a wide screen. Live, shared by layout and art. */
export function useStillLife(): boolean {
  const tier = useTier();
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  return shouldRenderStillLife(tier, wide);
}
