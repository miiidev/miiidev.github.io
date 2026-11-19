/** Where on screen the timeline's "pen" sits: this fraction of the viewport height from the top. */
export const PEN_LINE = 0.6;

interface FillInput {
  scroll: number;
  viewport: number;
  /** The timeline's top, in page coordinates. */
  top: number;
  height: number;
}

/** How much of the timeline's line is drawn (0 to 1): up to wherever the pen line crosses it. */
export function lineFill({ scroll, viewport, top, height }: FillInput): number {
  if (height <= 0) return 0;
  const drawn = (scroll + viewport * PEN_LINE - top) / height;
  return Math.min(Math.max(drawn, 0), 1);
}

/** How many milestones the drawn line has reached, given each node's position (0 to 1, ascending). */
export function reachedCount(marks: readonly number[], fill: number): number {
  let count = 0;
  while (count < marks.length && marks[count] <= fill) count += 1;
  return count;
}
