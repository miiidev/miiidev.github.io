import { useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { personalInfo } from '../data';
import CasePhysics, { type CaseStatus } from './CasePhysics';
import { LABEL_FONT } from './labels';
import { bakeRoomEnvironment, useFontReady, useOnScreen } from './scene';

const NAMES = personalInfo.skills.flatMap((g) => g.items.map((s) => s.name));

/**
 * The 3D type case (full tier): skill blocks in a steel case with real physics. Decorative; the skill
 * list beside it is the record. Renders on demand and only on screen; starts on first sight.
 */
export default function TypeCase3D() {
  const wrapper = useRef<HTMLDivElement>(null);
  const fontReady = useFontReady(LABEL_FONT);
  const seen = useOnScreen(wrapper);

  // The canvas inherits the native cursor from this wrapper; data-cursor shapes the press cursor too.
  const setCursor = useCallback((cursor: '' | 'grab' | 'grabbing') => {
    const el = wrapper.current;
    if (!el) return;
    el.style.cursor = cursor;
    if (cursor) el.dataset.cursor = 'grab';
    else delete el.dataset.cursor;
  }, []);

  // Held and settled as attributes: observable state for the page (and its tests), no React renders.
  const onStatus = useCallback(({ held, settled }: CaseStatus) => {
    const el = wrapper.current;
    if (!el) return;
    el.toggleAttribute('data-held', held);
    el.toggleAttribute('data-settled', settled);
  }, []);

  return (
    <div ref={wrapper} aria-hidden="true" data-type-case-canvas className="type-case-3d">
      <Canvas
        flat
        dpr={[1, 1.5]}
        frameloop={seen.now ? 'demand' : 'never'}
        camera={{ position: [0, 5.4, 5.8], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
        onCreated={({ gl, scene }) => bakeRoomEnvironment(gl, scene)}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 6, 4]} intensity={1.5} />
        {fontReady && <CasePhysics names={NAMES} started={seen.ever} setCursor={setCursor} onStatus={onStatus} />}
      </Canvas>
    </div>
  );
}
