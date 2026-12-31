/** The left and right edges of something on screen, in viewport pixels. */
export interface HorizontalSpan {
  left: number;
  right: number;
}

/** Room left between a revealed match and the edge of its box. */
const EDGE_GAP = 24;

/**
 * How far a sideways-scrolling box has to move for a match to be readable.
 *
 * Zero when the match already sits inside the box: stepping through matches in
 * one column must not make the table jitter. A match wider than the box is lined
 * up by its start, since that is where reading it begins.
 */
export function horizontalScrollToReveal(match: HorizontalSpan, box: HorizontalSpan): number {
  if (match.left >= box.left && match.right <= box.right) return 0;

  const toStart = match.left - (box.left + EDGE_GAP);
  if (match.left < box.left) return toStart;

  return Math.min(match.right - (box.right - EDGE_GAP), toStart);
}
