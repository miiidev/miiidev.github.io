import { useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import ExternalLink from '../../components/ExternalLink';
import type { Project } from '../../data';
import { asset } from '../../lib/asset';
import { shouldDismiss } from './gestures';

interface ProofDialogProps {
  project: Project | null;
  onClose: () => void;
}

const SECTIONS = [
  ['Problem', 'problem'],
  ['Approach', 'approach'],
  ['Result', 'result'],
  ['Limits', 'limits'],
  ['Role', 'role'],
] as const;

/** Tells the smooth scroller to hold the page still while a proof is open. */
const lockScroll = (locked: boolean): void => {
  window.dispatchEvent(new CustomEvent('press:scroll-lock', { detail: locked }));
};

/** Swipe the sheet down by its handle to close (phones); the sheet follows and eases back if not far enough. */
function useSwipeToClose(onClose: () => void) {
  const drag = useRef<{ y: number; t: number } | null>(null);
  // The handle moves the sheet it belongs to.
  const place = (handle: Element, dy: number, dragging: boolean) => {
    const sheet = handle.closest<HTMLElement>('.proof-panel');
    if (!sheet) return;
    sheet.style.translate = dy > 0 ? `0 ${dy}px` : '';
    sheet.toggleAttribute('data-dragging', dragging);
  };
  const end = (handle: Element) => {
    drag.current = null;
    place(handle, 0, false);
  };
  return {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      drag.current = { y: e.clientY, t: performance.now() };
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // A pointer already gone cannot be captured; the swipe still works over the handle.
      }
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (drag.current) place(e.currentTarget, e.clientY - drag.current.y, true);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      if (!drag.current) return;
      const gesture = { dy: e.clientY - drag.current.y, ms: performance.now() - drag.current.t };
      end(e.currentTarget);
      if (shouldDismiss(gesture)) onClose();
    },
    // A system gesture or palm rejection cancels the pointer: put the sheet back.
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => end(e.currentTarget),
  };
}

/**
 * The proof: a project's full case study in a native modal dialog (focus trapped, page inert,
 * Escape closes, focus returns to the opener). Every close path (Escape, backdrop, button, Back)
 * goes through the proof route so the address stays right. Full-screen sheet on phones.
 */
export default function ProofDialog({ project, onClose }: ProofDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pressedBackdrop = useRef(false);
  const swipe = useSwipeToClose(onClose);

  // Layout effect: the dialog is open (or closed) before the browser paints, so a view transition's
  // new snapshot always shows it.
  useLayoutEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (project && !d.open) {
      d.showModal();
      closeButton.current?.focus();
    }
    if (!project && d.open) d.close();
    lockScroll(!!project);
  }, [project]);

  useEffect(() => () => lockScroll(false), []);

  const panelStyle = project ? ({ viewTransitionName: `proof-${project.slug}` } as CSSProperties) : undefined;

  return (
    <dialog
      ref={dialog}
      className="proof-dialog"
      aria-labelledby="proof-title"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Backdrop closes only when the press started there too: selecting text and releasing
      // over the margin must not close the proof.
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) onClose();
      }}
    >
      {project && (
        <div className="proof-panel" style={panelStyle}>
          <div className="proof-handle" aria-hidden="true" {...swipe} />
          <header className="flex items-start justify-between gap-6">
            <div>
              <p className="tabular text-sm font-medium text-lead-soft">
                {project.year} · {project.state}
              </p>
              <h2 id="proof-title" className="mt-1 text-4xl font-extrabold tracking-[-0.025em] text-ink sm:text-5xl">
                {project.title}
              </h2>
              <p className="mt-3 max-w-[52ch] text-lg leading-relaxed">{project.description}</p>
            </div>
            <button
              ref={closeButton}
              type="button"
              onClick={onClose}
              aria-label="Close the proof"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border border-lead font-semibold text-lead hover:border-ink hover:text-ink"
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </header>

          {project.image && (
            <img
              src={asset(project.image)}
              alt={`${project.title} screenshot`}
              width={1440}
              height={684}
              className="mt-8 h-auto w-full border border-lead bg-ground"
            />
          )}

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {SECTIONS.map(([heading, key]) => {
              const text = project.caseStudy[key];
              return text ? (
                <section key={key} className={key === 'limits' ? 'proof-limits' : undefined}>
                  <h3 className="text-lg font-extrabold text-lead">{heading}</h3>
                  <p className="mt-2 max-w-[60ch] leading-relaxed">{text}</p>
                </section>
              ) : null;
            })}
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-4 gap-y-1 text-sm text-lead-soft">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-8">
            {project.repo && (
              <ExternalLink href={project.repo} className="inline-flex min-h-11 items-center font-semibold text-ink underline">
                Source code
              </ExternalLink>
            )}
            {project.demo && (
              <ExternalLink href={project.demo} className="inline-flex min-h-11 items-center font-semibold text-ink underline">
                Live site
              </ExternalLink>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
