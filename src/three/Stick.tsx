import { useMemo, useRef, type RefObject } from 'react';
import { extend, useFrame, type ThreeElement, type ThreeEvent } from '@react-three/fiber';
import { Color, type Group, type Mesh, type MeshBasicMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { HeroTimeline } from '../features/hero/timeline';
import { damp, inkProgress, layoutStick, lockProgress, stickFrame } from './layout';
import type { Glyph } from './glyphs';

// Declared as JSX so Fiber creates and disposes the geometry with its mesh.
extend({ RoundedBoxGeometry });
declare module '@react-three/fiber' {
  interface ThreeElements {
    roundedBoxGeometry: ThreeElement<typeof RoundedBoxGeometry>;
  }
}

/** Sort body: depth is the body size (1 em), height is type-high. */
const TYPE_HIGH = 0.9;
const BODY = 1;
const DROP_HEIGHT = 2.4;
const HOVER_LIFT = 0.22;
const TAIL = 0.9;
const HEAD = 0.16;
const FIT_WIDTH = 3.4;
const PARALLAX = { y: 0.28, x: 0.12, restY: -0.18 };
/** Longest step the sequence advances in one frame: a stall (shader compile) delays it, never skips it. */
const MAX_STEP_S = 0.05;
/** Close enough to a target to stop drawing frames. */
const SETTLED = 1e-3;
const STEEL = { color: '#a3aab1', metalness: 0.9, roughness: 0.28 } as const;
const KNEE = { color: '#8c939a', metalness: 0.9, roughness: 0.32 } as const;

/** Reads a design token so the scene's ink is the page's ink. */
const token = (name: string, fallback: string) =>
  new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);

interface StickProps {
  glyphs: readonly Glyph[];
  timeline: HeroTimeline;
  /** Whether the pointer is over the canvas: the tilt eases back to rest when it leaves. */
  pointerInside: RefObject<boolean>;
}

export default function Stick({ glyphs, timeline, pointerInside }: StickProps) {
  const layout = useMemo(() => layoutStick(glyphs.map((g) => g.advance)), [glyphs]);
  const frame = stickFrame(layout, { tail: TAIL, head: HEAD, fitWidth: FIT_WIDTH });
  const colours = useMemo(() => ({ lead: token('--color-lead', '#23262a'), ink: token('--color-ink', '#1e3bd6') }), []);
  const settleMs = timeline.doneMs + 100;

  const group = useRef<Group>(null);
  const sorts = useRef<(Group | null)[]>([]);
  const faces = useRef<(MeshBasicMaterial | null)[]>([]);
  const knee = useRef<Mesh>(null);
  const hovered = useRef(-1);
  const lifts = useRef<number[]>(glyphs.map(() => 0));
  const elapsedMs = useRef(0);

  /** Drop, lock and ink each sort; returns whether any is still moving. */
  const animateSorts = (elapsed: number, dt: number) =>
    layout.sorts.reduce((moving, placed, i) => {
      const sort = sorts.current[i];
      const face = faces.current[i];
      if (!sort || !face) return moving;
      const target = hovered.current === i ? HOVER_LIFT : 0;
      lifts.current[i] = damp(lifts.current[i], target, 14, dt);
      const drop = lockProgress(elapsed - i * timeline.dropStaggerMs);
      sort.position.y = (1 - drop) * DROP_HEIGHT + lifts.current[i];
      sort.rotation.z = (1 - drop) * ((i % 3) - 1) * 0.35;
      face.color.lerpColors(colours.lead, colours.ink, inkProgress(elapsed, placed.fromLeft, timeline));
      return moving || Math.abs(lifts.current[i] - target) > SETTLED;
    }, false);

  /** Slide the knee in to justify the line. */
  const animateKnee = (elapsed: number) => {
    if (knee.current) knee.current.position.x = layout.kneeX - HEAD / 2 - (1 - lockProgress(elapsed - timeline.kneeDelayMs)) * TAIL;
  };

  /** Tilt toward the pointer while it is over the canvas, back to rest when it leaves; returns whether still moving. */
  const animateParallax = (pointer: { x: number; y: number }, dt: number) => {
    const g = group.current;
    if (!g) return false;
    const inside = pointerInside.current;
    const ty = PARALLAX.restY + (inside ? pointer.x * PARALLAX.y : 0);
    const tx = inside ? -pointer.y * PARALLAX.x : 0;
    g.rotation.y = damp(g.rotation.y, ty, 3, dt);
    g.rotation.x = damp(g.rotation.x, tx, 3, dt);
    return Math.abs(g.rotation.y - ty) > SETTLED || Math.abs(g.rotation.x - tx) > SETTLED;
  };

  useFrame((state, dt) => {
    elapsedMs.current += Math.min(dt, MAX_STEP_S) * 1000;
    const elapsed = elapsedMs.current;
    const sortsMoving = animateSorts(elapsed, dt);
    animateKnee(elapsed);
    const tilting = animateParallax(state.pointer, dt);
    // On-demand rendering: request the next frame only while something is still moving.
    if (elapsed < settleMs || sortsMoving || tilting) state.invalidate();
  });

  const hover = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hovered.current = i;
  };
  const leave = (i: number) => () => {
    if (hovered.current === i) hovered.current = -1;
  };

  return (
    <group ref={group} scale={frame.scale} position={[0, -0.2, 0]}>
      {/* The stick: steel plate, back wall, fixed head (right) and the sliding knee (left). */}
      <mesh position={[frame.plateCentre, -TYPE_HIGH / 2 - 0.07, 0]}>
        <boxGeometry args={[frame.plateLength, 0.14, BODY * 1.25]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[frame.plateCentre, -0.12, -BODY * 0.62]}>
        <boxGeometry args={[frame.plateLength, TYPE_HIGH * 0.75, 0.1]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[frame.right + HEAD / 2, -0.05, 0]}>
        <boxGeometry args={[HEAD, TYPE_HIGH, BODY * 1.25]} />
        <meshStandardMaterial {...KNEE} />
      </mesh>
      <mesh ref={knee} position={[layout.kneeX - HEAD / 2 - TAIL, -0.05, 0]}>
        <boxGeometry args={[HEAD, TYPE_HIGH, BODY * 1.25]} />
        <meshStandardMaterial {...KNEE} />
      </mesh>

      {layout.sorts.map((placed, i) => (
        <group
          key={i}
          ref={(el) => {
            sorts.current[i] = el;
          }}
          position={[placed.x, DROP_HEIGHT, 0]}
          onPointerOver={hover(i)}
          onPointerOut={leave(i)}
        >
          <mesh>
            <roundedBoxGeometry args={[glyphs[i].advance - 0.015, TYPE_HIGH, BODY, 2, 0.025]} />
            <meshStandardMaterial color="#7b8288" metalness={0.85} roughness={0.38} />
          </mesh>
          {/* The face: the mirrored letter, inked as the roller passes. Unlit, like printed ink,
              so its colour is exactly the page's --color-ink. */}
          <mesh position={[0, TYPE_HIGH / 2 + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[glyphs[i].advance, BODY]} />
            <meshBasicMaterial
              ref={(m) => {
                faces.current[i] = m;
              }}
              alphaMap={glyphs[i].texture}
              alphaTest={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
