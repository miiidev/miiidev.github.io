import type { PointerEvent as ReactPointerEvent } from 'react';
import { personalInfo } from '../../data';

interface TypeCase2DProps {
  /** Blocks can be picked up and dragged; they spring back into their compartment when let go. */
  draggable: boolean;
}

/** Drag state lives on the block itself (data attributes): no React state per pointer move. */
const dragHandlers = {
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    // Primary button only, and a second pointer cannot take over a block already held.
    if (e.button !== 0 || el.dataset.from) return;
    el.dataset.from = `${e.clientX},${e.clientY}`;
    el.toggleAttribute('data-held', true);
    capture(el, e.pointerId);
  },
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (!el.dataset.from) return;
    const [x, y] = el.dataset.from.split(',').map(Number);
    el.style.translate = `${e.clientX - x}px ${e.clientY - y}px`;
  },
  onPointerUp: (e: ReactPointerEvent<HTMLElement>) => release(e.currentTarget),
  onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => release(e.currentTarget),
  onLostPointerCapture: (e: ReactPointerEvent<HTMLElement>) => release(e.currentTarget),
};

/** Best effort: a pointer that is already gone (cancelled, synthetic) cannot be captured. */
function capture(el: HTMLElement, pointerId: number) {
  try {
    el.setPointerCapture?.(pointerId);
  } catch {
    // The drag still works without capture while the pointer stays over the block.
  }
}

function release(el: HTMLElement) {
  delete el.dataset.from;
  el.toggleAttribute('data-held', false);
  el.style.translate = '';
}

/**
 * The type case on phones and other devices without the 3D scene: a compartment per domain, a
 * block per skill. Decorative (the accessible list sits beside it). Still under reduced motion.
 */
export default function TypeCase2D({ draggable }: TypeCase2DProps) {
  return (
    <div aria-hidden="true" data-type-case data-mode={draggable ? 'drag' : 'static'} className="type-case">
      {personalInfo.skills.map((group) => (
        <div key={group.domain} className="case-compartment">
          {group.items.map((skill) => (
            <span
              key={skill.name}
              data-block
              data-cursor={draggable ? 'grab' : undefined}
              className="case-block"
              {...(draggable ? dragHandlers : {})}
            >
              {skill.name}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
