import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useLongPressGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { DoorSymbol } from '@/components/door-symbol';
import type { useDoorLock } from '@/hooks/use-door-lock';
import {
  fitDoor,
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  NODES,
} from '@/logic/door-layout';

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = { lock: ReturnType<typeof useDoorLock> };

export function DoorLock({ lock }: Props) {
  const { phase, path } = lock;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const door = fitDoor(size.width || 1, size.height || 1);
  const color = {
    idle: '#ffb347',
    drawing: '#ffb347',
    sealed: '#ffe27a',
    failed: '#ff4530',
    open: '#fff3b0',
  }[phase];

  const fingerX = useSharedValue(0);
  const fingerY = useSharedValue(0);
  const shake = useSharedValue(0);
  const hold = useSharedValue(0);

  useEffect(() => {
    if (phase !== 'failed') return;
    const jerk = (x: number) => withTiming(x, { duration: 60 });
    shake.set(withSequence(jerk(-14), jerk(14), jerk(-10), jerk(10), jerk(-5), jerk(0)));
  }, [phase, shake]);

  // screen coordinates inside the door - pixels of the original picture.
  const toImage = (event: { x: number; y: number }) => {
    const point = { x: event.x / door.scale, y: event.y / door.scale };
    fingerX.set(point.x);
    fingerY.set(point.y);
    return point;
  };

  const drawGesture = usePanGesture({
    minDistance: 0,
    maxPointers: 1,
    enabled: phase === 'idle' || phase === 'drawing',
    disableReanimated: true,
    onBegin: (event) => lock.startDrawing(toImage(event)),
    onUpdate: (event) => lock.moveFinger(toImage(event)),
    onFinalize: () => lock.endDrawing(),
  });

  const holdGesture = useLongPressGesture({
    minDuration: 1500,
    maxDistance: 40,
    enabled: phase === 'sealed',
    disableReanimated: true,
    onBegin: () => hold.set(withTiming(1, { duration: 1500, easing: Easing.linear })),
    onActivate: () => lock.open(),
    onFinalize: () => {
      cancelAnimation(hold);
      hold.set(withTiming(0, { duration: 250 }));
      lock.releaseHandles();
    },
  });

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));
  const fingerProps = useAnimatedProps(() => ({ x2: fingerX.get(), y2: fingerY.get() }));
  const holdProps = useAnimatedProps(() => ({
    strokeDashoffset: 377 * (1 - hold.get()), // 377 = length of a circle with radius 60
  }));

  const linePoints = path.map((node) => `${NODES[node].x},${NODES[node].y}`).join(' ');
  const lastNode = phase === 'drawing' ? NODES[path[path.length - 1]] : undefined;

  return (
    <View
      style={styles.screen}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
      }}>
      {size.width > 0 && (
        <Animated.View
          style={[
            styles.door,
            { left: door.left, top: door.top, width: door.width, height: door.height },
            shakeStyle,
          ]}>
          <GestureDetector gesture={drawGesture}>
            <View style={StyleSheet.absoluteFill} collapsable={false} testID="door">
              <Animated.Image
                source={require('@/assets/images/door.png')}
                style={{ width: door.width, height: door.height }}
                accessibilityLabel="Closed door with four symbols"
              />
              <Svg
                style={[StyleSheet.absoluteFill, styles.drawing]}
                width={door.width}
                height={door.height}
                viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`}>
                {/* a wide glow under a thin bright polyline. */}
                {[34, 10].map((width) => (
                  <Polyline
                    key={width}
                    points={linePoints}
                    fill="none"
                    stroke={color}
                    strokeWidth={width}
                    strokeOpacity={width === 34 ? 0.3 : 0.95}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
                {lastNode && (
                  <AnimatedLine
                    x1={lastNode.x}
                    y1={lastNode.y}
                    animatedProps={fingerProps}
                    stroke={color}
                    strokeWidth={10}
                    strokeOpacity={0.8}
                    strokeLinecap="round"
                  />
                )}

                {NODES.map((_, index) => (
                  <DoorSymbol key={index} index={index} active={path.includes(index)} color={color} />
                ))}

                {(phase === 'sealed' || phase === 'open') &&
                  [393, 548].map((x) => (
                    <Circle
                      key={x}
                      cx={x}
                      cy={1010}
                      r={60}
                      fill={color}
                      fillOpacity={0.12}
                      stroke={color}
                      strokeOpacity={phase === 'open' ? 1 : 0.35}
                      strokeWidth={8}
                    />
                  ))}
                {phase === 'sealed' &&
                  [393, 548].map((x) => (
                    <AnimatedCircle
                      key={x}
                      cx={x}
                      cy={1010}
                      r={60}
                      fill="none"
                      stroke={color}
                      strokeWidth={12}
                      strokeDasharray={377}
                      animatedProps={holdProps}
                    />
                  ))}
              </Svg>
            </View>
          </GestureDetector>

          {phase === 'sealed' && (
            <GestureDetector gesture={holdGesture}>
              <View
                collapsable={false}
                accessibilityLabel="Door handles, press and hold"
                style={{
                  position: 'absolute',
                  left: 310 * door.scale,
                  top: 905 * door.scale,
                  width: 321 * door.scale,
                  height: 185 * door.scale,
                }}
              />
            </GestureDetector>
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  door: { position: 'absolute' },
  drawing: { pointerEvents: 'none' },
});
