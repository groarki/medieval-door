import { useEffect, useRef, useState } from 'react';

import type { Point } from '@/logic/door-layout';
import { checkStep, nodeAt } from '@/logic/pattern';
import { vibrateError, vibrateStep, vibrateSuccess } from '@/utils/haptics';
import { showAlert } from '@/utils/show-alert';

/**
 * idle    - waiting for a finger
 * drawing - the pattern is being drawn
 * sealed  - the pattern is correct, waiting for the long press on the handles
 * failed  - a mistake was made, the attempt is about to be reset
 * open    - the lock is open
 */
export type LockPhase = 'idle' | 'drawing' | 'sealed' | 'failed' | 'open';

export function useDoorLock(onOpened: () => void) {
  const [phase, setPhase] = useState<LockPhase>('idle');
  const [path, setPath] = useState<number[]>([]);

  // Gesture events can arrive faster than React renders, so the current values live in a ref.
  const current = useRef({ phase: 'idle' as LockPhase, path: [] as number[] });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const update = (nextPhase: LockPhase, nextPath: number[]) => {
    current.current.phase = nextPhase;
    current.current.path = nextPath;
    setPhase(nextPhase);
    setPath(nextPath);
  };

  const fail = (message: string) => {
    update('failed', current.current.path);
    vibrateError();
    timer.current = setTimeout(() => {
      showAlert('The lock resists', message, 'Try again', () => update('idle', []));
    }, 550);
  };

  const visit = (point: Point) => {
    const node = nodeAt(point);
    if (node === -1 || current.current.path.includes(node)) return;

    const nextPath = [...current.current.path, node];
    const result = checkStep(nextPath);
    update(result === 'complete' ? 'sealed' : 'drawing', nextPath);

    if (result === 'wrong') {
      fail('Wrong symbol! The mechanism jerks back and resets.');
    } else {
      vibrateStep();
    }
  };

  const startDrawing = (point: Point) => {
    if (current.current.phase === 'idle') visit(point);
  };

  const moveFinger = (point: Point) => {
    if (current.current.phase === 'drawing') visit(point);
  };

  const endDrawing = () => {
    if (current.current.phase !== 'drawing') return;
    if (current.current.path.length === 1) {
      update('idle', []); // just an accidental tap 
    } else {
      fail('You lifted your finger before the pattern was finished.');
    }
  };

  const open = () => {
    if (current.current.phase !== 'sealed') return;
    update('open', current.current.path);
    vibrateSuccess();
    timer.current = setTimeout(() => {
      showAlert('The lock is open!', 'The seal breaks and the way forward is clear.', 'Enter', onOpened);
    }, 550);
  };

  const releaseHandles = () => {
    if (current.current.phase === 'sealed') {
      fail('You let go of the handles too early and the seal closed again.');
    }
  };

  const reset = () => {
    clearTimeout(timer.current);
    update('idle', []);
  };

  return { phase, path, reset, startDrawing, moveFinger, endDrawing, open, releaseHandles };
}
