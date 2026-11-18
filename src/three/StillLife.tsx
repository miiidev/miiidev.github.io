import { useEffect, useRef, useState, type RefObject } from 'react';
import { Canvas, invalidate } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toSorts } from '../press/sorts';
import type { HeroTimeline } from '../features/hero/timeline';
import { GLYPH_FONT, makeGlyph, type Glyph } from './glyphs';
import Stick from './Stick';

const FONT_TIMEOUT_MS = 3000;

interface StillLifeProps {
  text: string;
  timeline: HeroTimeline;
}

/** Faces need the real font: wait for it (at most a few seconds, then use whatever is there). */
function useGlyphs(text: string): Glyph[] | null {
  const [glyphs, setGlyphs] = useState<Glyph[] | null>(null);
  useEffect(() => {
    let alive = true;
    let made: Glyph[] = [];
    const build = () => {
      if (!alive) return;
      made = toSorts(text).flat().map(makeGlyph);
      setGlyphs(made);
    };
    const timeout = new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
    Promise.race([document.fonts.load(GLYPH_FONT), timeout]).then(build, build);
    return () => {
      alive = false;
      made.forEach((g) => g.texture.dispose());
    };
  }, [text]);
  return glyphs;
}

/** Renders only while on screen: a hidden canvas costs nothing. */
function useOnScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? false));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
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
  const onScreen = useOnScreen(wrapper);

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
        onCreated={({ gl, scene }) => {
          const pmrem = new PMREMGenerator(gl);
          const room = new RoomEnvironment();
          scene.environment = pmrem.fromScene(room, 0.04).texture;
          room.dispose();
          pmrem.dispose();
        }}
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
