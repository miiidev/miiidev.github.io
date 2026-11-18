import { Component, Suspense, lazy, type ReactNode } from 'react';
import { toSorts } from '../../press/sorts';
import { LOCK, springEasing } from '../../press/spring';
import { heroTimeline } from './timeline';
import { useStillLife } from './useStillLife';

const StillLife = lazy(() => import('../../three/StillLife'));

const LOCK_MS = springEasing(LOCK).durationMs;

/** If WebGL or the chunk fails, the still life is simply absent; nothing else on the page depends on it. */
class Absent extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The hero's 3D still life (desktop, full tier only). Its slot is reserved at first render, so the
 * lazily loaded canvas never shifts the layout; everyone else gets nothing extra.
 */
export default function HeroArt({ handle }: { handle: string }) {
  if (!useStillLife()) return null;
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
