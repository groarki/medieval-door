import { NODES, type Point } from '@/logic/door-layout';

// the pattern: fire  -> water -> sun -> earth. 
export const SECRET_PATTERN = [0, 3, 1, 2];

export type StepResult = 'correct' | 'wrong' | 'complete';

/** сhecks the last symbol of the drawn path against the secret pattern. */
export function checkStep(path: number[], secret: number[] = SECRET_PATTERN): StepResult {
  const last = path.length - 1;
  if (path[last] !== secret[last]) return 'wrong';
  return path.length === secret.length ? 'complete' : 'correct';
}

// shoves number of the symbol under the finger, or -1 if there is none. 
export function nodeAt(point: Point): number {
  return NODES.findIndex(
    (node) => Math.hypot(node.x - point.x, node.y - point.y) <= 72,
  );
}
