import { Suspense, lazy } from 'react';
import Absent from '../../components/Absent';
import { toSorts } from '../../press/sorts';
import { LOCK, springEasing } from '../../press/spring';
import { heroTimeline } from './timeline';
import { useScene3D } from '../../press/useScene3D';

const StillLife = lazy(() => import('../../three/StillLife'));

const LOCK_MS = springEasing(LOCK).durationMs;

/**
 * The hero's 3D still life (desktop, full tier only). Its slot is reserved at first render, so the
 * lazily loaded canvas never shifts the layout; everyone else gets nothing extra.
 */
export default function HeroArt({ handle }: { handle: string }) {
  if (!useScene3D()) return null;
  const timeline = heroTimeline({ sorts: toSorts(handle).flat().length, lockMs: LOCK_MS });
  return (
    <div className="still-life-slot" data-hero-art>
      <Absent>
        <Suspense fallback={null}>
          <StillLife text={handle} timeline={timeline} />
        </Suspense>
      </Absent>
    </div>
  );
}
