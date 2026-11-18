import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

const env = vi.hoisted(() => ({ tier: 'flat' as 'full' | 'flat' | 'calm', scene3d: false, fail3d: false }));
vi.mock('../../press/tier', async (orig) => ({ ...(await orig<typeof import('../../press/tier')>()), useTier: () => env.tier }));
vi.mock('../../press/useScene3D', () => ({ useScene3D: () => env.scene3d }));
vi.mock('../../three/TypeCase3D', () => ({
  default: () => {
    if (env.fail3d) throw new Error('WebGL unavailable');
    return <div data-testid="type-case-3d" />;
  },
}));

import Toolkit from './Toolkit';
import { personalInfo } from '../../data';

const allSkills = personalInfo.skills.flatMap((g) => g.items.map((s) => s.name));

describe('Toolkit', () => {
  afterEach(() => {
    env.tier = 'flat';
    env.scene3d = false;
    env.fail3d = false;
    vi.restoreAllMocks();
  });

  it('falls back to the draggable 2D case if the 3D case fails, never an empty slot', async () => {
    env.tier = 'full';
    env.scene3d = true;
    env.fail3d = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<Toolkit />);
    await vi.waitFor(() => expect(container.querySelector('[data-type-case]')).not.toBeNull());
    expect(container.querySelector('[data-type-case]')).toHaveAttribute('data-mode', 'drag');
  });

  it('always lists every skill under its domain, as the accessible record', () => {
    render(<Toolkit />);
    for (const group of personalInfo.skills) {
      const list = screen.getByRole('heading', { level: 3, name: group.domain }).parentElement!.querySelector('ul')!;
      expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual(group.items.map((s) => s.name));
    }
  });

  it('sets one decorative block per skill in the type case, hidden from assistive tech', () => {
    const { container } = render(<Toolkit />);
    const caseEl = container.querySelector('[data-type-case]')!;
    expect(caseEl).toHaveAttribute('aria-hidden', 'true');
    expect(Array.from(caseEl.querySelectorAll('[data-block]')).map((b) => b.textContent)).toEqual(allSkills);
  });

  it('lets the blocks be picked up and dragged (flat tier), and says so with the grab cursor', () => {
    const { container } = render(<Toolkit />);
    const block = container.querySelector('[data-block]')!;
    expect(block).toHaveAttribute('data-cursor', 'grab');
    expect(container.querySelector('[data-type-case]')).toHaveAttribute('data-mode', 'drag');
  });

  it('is a still case under reduced motion: no dragging, no grab cursor', () => {
    env.tier = 'calm';
    const { container } = render(<Toolkit />);
    expect(container.querySelector('[data-type-case]')).toHaveAttribute('data-mode', 'static');
    expect(container.querySelector('[data-block]')).not.toHaveAttribute('data-cursor');
  });

  it('loads the 3D physics case on capable desktops instead of the 2D one', async () => {
    env.tier = 'full';
    env.scene3d = true;
    const { container } = render(<Toolkit />);
    expect(await screen.findByTestId('type-case-3d')).toBeInTheDocument();
    expect(container.querySelector('[data-type-case]')).toBeNull();
    // The list is still there.
    expect(screen.getByText('PyTorch')).toBeInTheDocument();
  });
});

describe('TypeCase2D drag', () => {
  it('follows the pointer while held and springs back on release (or cancel)', () => {
    const { container } = render(<Toolkit />);
    const block = container.querySelector<HTMLElement>('[data-block]')!;
    fireEvent.pointerDown(block, { clientX: 10, clientY: 10, pointerId: 1 });
    expect(block).toHaveAttribute('data-held');
    fireEvent.pointerMove(block, { clientX: 40, clientY: 25, pointerId: 1 });
    expect(block.style.translate).toBe('30px 15px');
    fireEvent.pointerUp(block, { pointerId: 1 });
    expect(block.style.translate).toBe('');
    expect(block).not.toHaveAttribute('data-held');

    fireEvent.pointerDown(block, { clientX: 0, clientY: 0, pointerId: 2 });
    fireEvent.pointerMove(block, { clientX: 5, clientY: 5, pointerId: 2 });
    fireEvent.pointerCancel(block, { pointerId: 2 });
    expect(block.style.translate).toBe('');
  });

  it('ignores moves when nothing is held', () => {
    const { container } = render(<Toolkit />);
    const block = container.querySelector<HTMLElement>('[data-block]')!;
    fireEvent.pointerMove(block, { clientX: 40, clientY: 25 });
    expect(block.style.translate).toBe('');
  });
});
