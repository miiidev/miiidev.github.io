/** rest: a small sort · caret: over links and buttons · pull: over formes · grab: over draggable sorts. */
export type CursorMode = 'rest' | 'caret' | 'pull' | 'grab';

const HINTS: readonly CursorMode[] = ['pull', 'grab'];

/** The cursor mode for whatever the pointer is over; an explicit data-cursor hint wins. */
export function cursorModeFor(target: Element | null): CursorMode {
  if (!target) return 'rest';
  const hinted = target.closest('[data-cursor]')?.getAttribute('data-cursor');
  if (hinted && (HINTS as readonly string[]).includes(hinted)) return hinted as CursorMode;
  return target.closest('a, button, [role="button"], label, summary') ? 'caret' : 'rest';
}
