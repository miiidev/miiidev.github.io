import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Body, Box, PointToPointConstraint, SAPBroadphase, Vec3, World } from 'cannon-es';
import { Color, Plane, Vector3, type Mesh } from 'three';
import { BLOCK, blockWidth, isSettled, spawnBlocks, trayBoxes, trayFor, type BoxSpec } from '../features/toolkit/caseLayout';
import { makeLabel } from './labels';

const WALL = { height: 0.55, thickness: 0.12 };
const STEP_S = 1 / 60;
const MAX_STEP_S = 0.05;
/** A block thrown out of the case falls past this and comes back from above. */
const LOST_Y = -4;
const LIFT = 0.55;
/** A firm but yielding grip: dragging into a wall or a stack pushes, never tunnels. */
const GRIP_FORCE = 40;
/** After this long with nothing held, stop drawing even if a block keeps micro-jittering. */
const QUIET_CAP_MS = 8000;

export interface CaseStatus {
  held: boolean;
  settled: boolean;
}

const token = (name: string, fallback: string) =>
  new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);

const staticBox = ({ half, at }: BoxSpec) =>
  new Body({ mass: 0, shape: new Box(new Vec3(...half)), position: new Vec3(...at) });

interface CasePhysicsProps {
  names: readonly string[];
  /** The case only starts dropping its blocks once it has been seen. */
  started: boolean;
  /** Shows the cursor over the case: grab over a block, grabbing while held. */
  setCursor: (cursor: '' | 'grab' | 'grabbing') => void;
  /** Reports changes in what the case is doing (held, settled): used by the page for state hooks. */
  onStatus: (status: CaseStatus) => void;
}

/**
 * The type case with real physics (cannon-es): blocks drop in, tumble and stack; grab one to lift
 * and swing it on a pivot (a constraint to an invisible hand following the pointer), let go to throw.
 * Renders on demand: frames only while something moves.
 */
export default function CasePhysics({ names, started, setCursor, onStatus }: CasePhysicsProps) {
  const invalidate = useThree((s) => s.invalidate);
  const widths = useMemo(() => names.map(blockWidth), [names]);
  const tray = useMemo(() => trayFor(widths), [widths]);
  const boxes = useMemo(() => trayBoxes(tray, WALL), [tray]);
  const spawns = useMemo(() => spawnBlocks(widths, tray), [widths, tray]);
  const labels = useMemo(() => names.map(makeLabel), [names]);
  useEffect(() => () => labels.forEach((t) => t.dispose()), [labels]);
  const ink = useMemo(() => token('--color-ink', '#1e3bd6'), []);

  const physics = useMemo(() => {
    const world = new World({ gravity: new Vec3(0, -9.82, 0), allowSleep: true });
    world.broadphase = new SAPBroadphase(world);
    world.defaultContactMaterial.friction = 0.45;
    world.defaultContactMaterial.restitution = 0.08;
    [boxes.floor, ...boxes.walls].forEach((b) => world.addBody(staticBox(b)));
    const bodies = widths.map((w, i) => {
      const body = new Body({
        mass: 1,
        shape: new Box(new Vec3(w / 2, BLOCK.height / 2, BLOCK.depth / 2)),
        position: new Vec3(spawns[i].x, spawns[i].y, spawns[i].z),
        linearDamping: 0.05,
        angularDamping: 0.25,
        sleepSpeedLimit: 0.08,
      });
      body.angularVelocity.set(((i % 3) - 1) * 0.6, 0, ((i % 2) - 0.5) * 0.8);
      world.addBody(body);
      return body;
    });
    // The hand has no shape and joins no collision pairs.
    const hand = new Body({ mass: 0, type: Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 });
    world.addBody(hand);
    return { world, bodies, hand };
  }, [widths, boxes, spawns]);

  const meshes = useRef<(Mesh | null)[]>([]);
  const held = useRef<{ constraint: PointToPointConstraint; plane: Plane; pointerId: number } | null>(null);
  const quietMs = useRef(0);
  const status = useRef<CaseStatus>({ held: false, settled: false });
  const hit = useMemo(() => new Vector3(), []);

  const report = (next: CaseStatus) => {
    if (next.held === status.current.held && next.settled === status.current.settled) return;
    status.current = next;
    onStatus(next);
  };

  // Wake the scene when the case is first seen, so the drop starts even if no frame is pending.
  useEffect(() => {
    if (started) invalidate();
  }, [started, invalidate]);

  // Letting go anywhere releases the block with its momentum (a throw); only the grabbing pointer counts.
  useEffect(() => {
    const release = (e: PointerEvent) => {
      if (!held.current || e.pointerId !== held.current.pointerId) return;
      physics.world.removeConstraint(held.current.constraint);
      held.current = null;
      quietMs.current = 0;
      setCursor('grab');
      invalidate();
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      if (held.current) physics.world.removeConstraint(held.current.constraint);
      held.current = null;
    };
  }, [physics, invalidate, setCursor]);

  const grab = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0 || !started || held.current) return;
    e.stopPropagation();
    // Capture: the drag keeps tracking past the canvas edge.
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const body = physics.bodies[i];
    const at = new Vec3(e.point.x, e.point.y, e.point.z);
    physics.hand.position.copy(at);
    const constraint = new PointToPointConstraint(body, body.pointToLocalFrame(at), physics.hand, new Vec3(), GRIP_FORCE);
    physics.world.addConstraint(constraint);
    body.wakeUp();
    held.current = { constraint, plane: new Plane(new Vector3(0, 1, 0), -(e.point.y + LIFT)), pointerId: e.pointerId };
    quietMs.current = 0;
    setCursor('grabbing');
    invalidate();
  };

  /** Brings a block lost over the edge back from above, each at its own height so none collide. */
  const recover = (body: Body, i: number) => {
    if (body.position.y >= LOST_Y) return;
    body.position.set(spawns[i].x, spawns[i].y + 1.5 + i * 0.3, spawns[i].z);
    body.previousPosition.copy(body.position);
    body.interpolatedPosition.copy(body.position);
    body.velocity.setZero();
    body.angularVelocity.setZero();
    quietMs.current = 0;
  };

  useFrame((state, dt) => {
    if (!started) return;
    if (held.current) {
      state.raycaster.setFromCamera(state.pointer, state.camera);
      if (state.raycaster.ray.intersectPlane(held.current.plane, hit)) physics.hand.position.set(hit.x, hit.y, hit.z);
    }
    const step = Math.min(dt, MAX_STEP_S);
    physics.world.step(STEP_S, step, 3);
    physics.bodies.forEach((body, i) => {
      recover(body, i);
      const mesh = meshes.current[i];
      if (!mesh) return;
      const p = body.interpolatedPosition;
      const q = body.interpolatedQuaternion;
      mesh.position.set(p.x, p.y, p.z);
      mesh.quaternion.set(q.x, q.y, q.z, q.w);
    });
    quietMs.current += held.current ? 0 : step * 1000;
    const speeds = physics.bodies.map((b) => (b.sleepState === Body.SLEEPING ? 0 : b.velocity.length() + b.angularVelocity.length()));
    const settled = isSettled(speeds, !!held.current) || (!held.current && quietMs.current > QUIET_CAP_MS);
    report({ held: !!held.current, settled });
    if (!settled) invalidate();
  });

  return (
    <group>
      {/* The case: steel floor and lead walls, from the same boxes as the physics. */}
      <mesh position={boxes.floor.at as [number, number, number]}>
        <boxGeometry args={boxes.floor.half.map((h) => h * 2) as [number, number, number]} />
        <meshStandardMaterial color="#a3aab1" metalness={0.85} roughness={0.35} />
      </mesh>
      {boxes.walls.map((wall, i) => (
        <mesh key={i} position={wall.at as [number, number, number]}>
          <boxGeometry args={wall.half.map((h) => h * 2) as [number, number, number]} />
          <meshStandardMaterial color="#5b6168" metalness={0.8} roughness={0.4} />
        </mesh>
      ))}

      {widths.map((w, i) => (
        <mesh
          key={names[i]}
          ref={(m) => {
            meshes.current[i] = m;
          }}
          position={[spawns[i].x, spawns[i].y, spawns[i].z]}
          onPointerDown={grab(i)}
          onPointerOver={() => {
            if (!held.current) setCursor('grab');
          }}
          onPointerOut={() => {
            if (!held.current) setCursor('');
          }}
        >
          <boxGeometry args={[w, BLOCK.height, BLOCK.depth]} />
          <meshStandardMaterial color="#7b8288" metalness={0.8} roughness={0.4} />
          {/* The face: the skill name, inked. */}
          <mesh position={[0, BLOCK.height / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w * 0.92, BLOCK.depth * 0.7]} />
            <meshBasicMaterial color={ink} alphaMap={labels[i]} alphaTest={0.5} />
          </mesh>
        </mesh>
      ))}
    </group>
  );
}
