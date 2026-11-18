/** Wood-type blocks for the type case: height and depth fixed, width by the skill name. World units. */
export const BLOCK = Object.freeze({ height: 0.42, depth: 0.62, minWidth: 0.9, maxWidth: 2.6 });

const CHAR_WIDTH = 0.13;
const PADDING = 0.32;
const GAP = 0.06;
const SETTLED_SPEED = 0.05;

export function blockWidth(name: string): number {
  return Math.min(BLOCK.maxWidth, Math.max(BLOCK.minWidth, PADDING + name.length * CHAR_WIDTH));
}

export interface Tray {
  width: number;
  depth: number;
}

/** A tray about three blocks deep, wide enough for a few blocks side by side. */
export function trayFor(widths: readonly number[]): Tray {
  const widest = Math.max(BLOCK.minWidth, ...widths);
  return { width: Math.max(widest * 2.4, 5.2), depth: BLOCK.depth * 3.6 };
}

export interface Spawn {
  x: number;
  y: number;
  z: number;
}

/**
 * Starting positions above the tray: blocks are packed left to right in rows across the tray's
 * three lanes, each row a layer higher than the last, so nothing starts overlapped. Deterministic.
 */
export function spawnBlocks(widths: readonly number[], tray: Tray): Spawn[] {
  const lanes = [-1, 0, 1].map((k) => k * (BLOCK.depth + GAP));
  const usable = tray.width - GAP * 2;
  let cursor = 0;
  let row = 0;
  return widths.map((w) => {
    if (cursor + w > usable) {
      cursor = 0;
      row += 1;
    }
    const x = -usable / 2 + cursor + w / 2;
    cursor += w + GAP;
    const lane = lanes[row % lanes.length];
    const layer = Math.floor(row / lanes.length);
    return { x, y: 1.2 + row * 0.35 + layer * (BLOCK.height + GAP), z: lane };
  });
}

/** Whether the scene can stop drawing: every block (nearly) at rest and none held by the pointer. */
export function isSettled(speeds: readonly number[], holding: boolean): boolean {
  return !holding && speeds.every((s) => s < SETTLED_SPEED);
}

export interface BoxSpec {
  /** Half-extents (cannon Box convention); a mesh's box geometry is twice these. */
  half: readonly [number, number, number];
  at: readonly [number, number, number];
}

/**
 * The case's floor and four walls as boxes, one description for both the physics bodies and the
 * visible meshes so they cannot drift apart. Floor surface at y = 0, walls from 0 to wall height.
 */
export function trayBoxes(tray: Tray, wall: { height: number; thickness: number }): { floor: BoxSpec; walls: BoxSpec[] } {
  const { width: w, depth: d } = tray;
  const t = wall.thickness;
  const h = wall.height / 2;
  return {
    floor: { half: [w / 2 + t, t / 2, d / 2 + t], at: [0, -t / 2, 0] },
    walls: [
      { half: [t / 2, h, d / 2 + t], at: [-(w / 2 + t / 2), h, 0] },
      { half: [t / 2, h, d / 2 + t], at: [w / 2 + t / 2, h, 0] },
      { half: [w / 2 + t, h, t / 2], at: [0, h, -(d / 2 + t / 2)] },
      { half: [w / 2 + t, h, t / 2], at: [0, h, d / 2 + t / 2] },
    ],
  };
}
