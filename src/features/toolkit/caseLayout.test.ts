import { describe, expect, it } from 'vitest';
import { blockWidth, isSettled, spawnBlocks, trayBoxes, trayFor, BLOCK } from './caseLayout';

describe('blockWidth', () => {
  it('grows with the name, within bounds', () => {
    expect(blockWidth('Git')).toBeLessThan(blockWidth('Framer Motion'));
    expect(blockWidth('C')).toBeGreaterThanOrEqual(BLOCK.minWidth);
    expect(blockWidth('A very long skill name indeed')).toBeLessThanOrEqual(BLOCK.maxWidth);
  });
});

describe('trayFor', () => {
  it('is wide enough for the widest block and deep enough to hold them all', () => {
    const widths = ['Python', 'Tailwind CSS', 'Git'].map(blockWidth);
    const tray = trayFor(widths);
    expect(tray.width).toBeGreaterThan(Math.max(...widths) * 2);
    expect(tray.depth).toBeGreaterThan(BLOCK.depth * 2);
  });
});

describe('spawnBlocks', () => {
  const names = ['Python', 'PyTorch', 'React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Framer Motion', 'Node.js', 'Git', 'Vite'];
  const widths = names.map(blockWidth);
  const tray = trayFor(widths);
  const spawned = spawnBlocks(widths, tray);

  it('places one block per skill, above the tray floor, inside its walls', () => {
    expect(spawned).toHaveLength(names.length);
    for (const [i, b] of spawned.entries()) {
      expect(b.y).toBeGreaterThan(BLOCK.height);
      expect(Math.abs(b.x) + widths[i] / 2).toBeLessThanOrEqual(tray.width / 2);
      expect(Math.abs(b.z) + BLOCK.depth / 2).toBeLessThanOrEqual(tray.depth / 2);
    }
  });

  it('starts no two blocks overlapping (they would explode apart)', () => {
    for (let i = 0; i < spawned.length; i++) {
      for (let j = i + 1; j < spawned.length; j++) {
        const a = spawned[i];
        const b = spawned[j];
        const apartX = Math.abs(a.x - b.x) >= (widths[i] + widths[j]) / 2 - 1e-9;
        const apartY = Math.abs(a.y - b.y) >= BLOCK.height - 1e-9;
        const apartZ = Math.abs(a.z - b.z) >= BLOCK.depth - 1e-9;
        expect(apartX || apartY || apartZ, `${names[i]} vs ${names[j]}`).toBe(true);
      }
    }
  });

  it('is deterministic (same drop every visit)', () => {
    expect(spawnBlocks(widths, tray)).toEqual(spawned);
  });
});

describe('isSettled', () => {
  it('is settled only when every block has (nearly) stopped and nothing is held', () => {
    expect(isSettled([0.001, 0.002], false)).toBe(true);
    expect(isSettled([0.001, 0.4], false)).toBe(false);
    expect(isSettled([0, 0], true)).toBe(false);
    expect(isSettled([], false)).toBe(true);
  });
});

describe('trayBoxes (one source for the physics bodies and the visible meshes)', () => {
  const tray = { width: 5, depth: 2 };
  const wall = { height: 0.55, thickness: 0.12 };
  const { floor, walls } = trayBoxes(tray, wall);
  const top = (b: { half: readonly number[]; at: readonly number[] }) => b.at[1] + b.half[1];
  const bottom = (b: { half: readonly number[]; at: readonly number[] }) => b.at[1] - b.half[1];

  it('has its floor surface at y = 0', () => {
    expect(top(floor)).toBeCloseTo(0);
  });

  it('stands four walls from the floor to exactly the visible wall height (half-extents, not full)', () => {
    expect(walls).toHaveLength(4);
    for (const w of walls) {
      expect(bottom(w)).toBeCloseTo(0);
      expect(top(w)).toBeCloseTo(wall.height);
    }
  });

  it('puts the inner faces of the walls on the tray edges', () => {
    const inner = walls.map((w) => (w.half[0] < w.half[2] ? Math.abs(w.at[0]) - w.half[0] : Math.abs(w.at[2]) - w.half[2]));
    expect(inner.sort()).toEqual([1, 1, 2.5, 2.5].map((v) => expect.closeTo(v)));
  });
});
