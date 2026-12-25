import { Circle, G, Path } from 'react-native-svg';

import { NODES } from '@/logic/door-layout';

// Drawn around (0, 0). Order matches NODES: Fire, Sun, Earth, Water.
const SHAPES = [
  'M0 -34 L34 28 L-34 28 Z',
  'M-15 0 A15 15 0 1 0 15 0 A15 15 0 1 0 -15 0 M0 -36 V-25 M0 25 V36 M-36 0 H-25 M25 0 H36 M-25 -25 L-18 -18 M18 18 L25 25 M25 -25 L18 -18 M-18 18 L-25 25',
  'M-28 -28 H28 V28 H-28 Z M0 -28 V28 M-28 0 H28',
  'M-34 -18 Q-17 -36 0 -18 T34 -18 M-34 2 Q-17 -16 0 2 T34 2 M-34 22 Q-17 4 0 22 T34 22',
];

type Props = { index: number; active: boolean; color: string };

export function DoorSymbol({ index, active, color }: Props) {
  const { x, y } = NODES[index];
  return (
    <G x={x} y={y}>
      {active && <Circle r={54} fill={color} opacity={0.25} />}
      {active && <Path d={SHAPES[index]} stroke={color} strokeWidth={16} opacity={0.35} fill="none" />}
      <Path
        d={SHAPES[index]}
        stroke={active ? color : '#d9a566'}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active ? 1 : 0.65}
        fill="none"
      />
    </G>
  );
}
