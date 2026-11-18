import { useEffect, useMemo, useRef } from 'react';
import { Canvas, invalidate } from '@react-three/fiber';
import { toSorts } from '../press/sorts';
import type { HeroTimeline } from '../features/hero/timeline';
import { GLYPH_FONT, makeGlyph, type Glyph } from './glyphs';
import Stick from './Stick';
import { bakeRoomEnvironment, useFontReady, useOnScreen } from './scene';

interface StillLifeProps {
  text: string;
  timeline: HeroTimeline;
}

/** Faces need the real font: build them once it has loaded (or after the timeout). */
function useGlyphs(text: string): Glyph[] | null {
  const ready = useFontReady(GLYPH_FONT);
  const glyphs = useMemo(() => (ready ? toSorts(text).flat().map(makeGlyph) : null), [ready, text]);
  useEffect(() => () => glyphs?.forEach((g) => g.texture.dispose()), [glyphs]);
  return glyphs;
}

/**
 * The hero's still life: cast sorts spelling the handle, mirrored and inked, in a steel stick.
 * Decorative (aria-hidden). Renders on demand: frames are drawn only while something moves.
 * Lit by a procedural room environment, so nothing is downloaded.
 */
export default function StillLife({ text, timeline }: StillLifeProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const pointerInside = useRef(false);
  const glyphs = useGlyphs(text);
  const onScreen = useOnScreen(wrapper).now;

  return (
    <div ref={wrapper} aria-hidden="true" data-still-life className="still-life">
      <Canvas
        flat
        dpr={[1, 1.5]}
        frameloop={onScreen ? 'demand' : 'never'}
        camera={{ position: [0, 3.4, 4.6], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
        onPointerMove={() => {
          pointerInside.current = true;
          invalidate();
        }}
        onPointerLeave={() => {
          pointerInside.current = false;
          invalidate();
        }}
        onCreated={({ gl, scene }) => bakeRoomEnvironment(gl, scene)}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[2.5, 5, 3]} intensity={1.6} />
        {glyphs && (
          // Keyed by the letters: a new handle remounts the stick with fresh per-sort state.
          <Stick key={glyphs.map((g) => g.char).join('')} glyphs={glyphs} timeline={timeline} pointerInside={pointerInside} />
        )}
      </Canvas>
    </div>
  );
}
