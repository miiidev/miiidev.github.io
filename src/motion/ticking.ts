import { GlobalResizeManager, globalVisibilityManager, ticker } from '@scrollcraft/core';

let nextId = 0;

interface FrameTask {
  measure: () => void;
  update: (deltaTime: number) => void;
  render: () => void;
  /** Told when the element enters or leaves the viewport, so a solver can sleep. */
  onVisibility?: (visible: boolean) => void;
}

/**
 * Runs a solver on ScrollCraft's shared ticker (update, then render) only while `node` is on screen,
 * re-measuring when it resizes, when fonts settle and when it comes back into view.
 * Returns the cleanup.
 */
export function runWhileVisible(node: HTMLElement, task: FrameTask): () => void {
  const id = `site-${(nextId += 1)}`;
  let alive = true;
  const measure = () => alive && task.measure();

  const unobserveResize = GlobalResizeManager.observe(node, measure);
  document.fonts?.ready.then(measure);
  ticker.add(id, 'update', (dt) => task.update(dt));
  ticker.add(id, 'render', () => task.render());

  const unobserveVisibility = globalVisibilityManager.observe(node, (visible) => {
    task.onVisibility?.(visible);
    if (visible) {
      measure();
      ticker.resumeTask(id);
    } else {
      ticker.pauseTask(id);
    }
  });

  return () => {
    alive = false;
    unobserveVisibility();
    unobserveResize();
    ticker.remove(id);
  };
}
