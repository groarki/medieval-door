import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DoorLock } from '@/components/door-lock';
import { StoryModal } from '@/components/story-modal';
import { useDoorLock } from '@/hooks/use-door-lock';
import { SECRET_PATTERN } from '@/logic/pattern';

const STORIES = {
  corridor: {
    title: 'The Corridor',
    paragraphs: [
      'The corridor ends at a heavy door. Four symbols are carved into it: Fire, Sun, Earth and Water.',
      'An inscription on the wall reads:',
      '“Fire fell into the Water. The Water rose to the Sun. The Sun sank into the Earth. Then hold the door, and do not let go.”',
    ],
    button: 'Approach the door',
  },
  chamber: {
    title: 'The Chamber',
    paragraphs: [
      'The door swings open and warm light spills over the stone floor.',
      'You step inside. The adventure continues…',
    ],
    button: 'Play again',
  },
};

export default function DoorScreen() {
  const insets = useSafeAreaInsets();

  // the story is kept after closing, so the text does not vanish during the fade-out.
  const [story, setStory] = useState<keyof typeof STORIES>('corridor');
  const [storyVisible, setStoryVisible] = useState(true);

  const showStory = (next: keyof typeof STORIES) => {
    setStory(next);
    setStoryVisible(true);
  };

  const lock = useDoorLock(() => showStory('chamber'));

  const returnToCorridor = () => {
    lock.reset();
    showStory('corridor');
  };

  // one segment for every symbol and one for the final long press.
  const total = SECRET_PATTERN.length + 1;
  const done = lock.phase === 'open' ? total : lock.path.length;
  const failed = lock.phase === 'failed';
  const hint = {
    idle: 'Touch a symbol and draw the pattern',
    drawing: 'Keep going, do not lift your finger',
    sealed: 'Pattern accepted! Press and hold the door handles',
    failed: 'The mechanism jerks back!',
    open: 'The lock is open!',
  }[lock.phase];

  return (
    <View style={styles.screen}>
      <DoorLock lock={lock} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to the corridor"
        onPress={returnToCorridor}
        style={({ pressed }) => [
          styles.back,
          { top: insets.top + 12, left: insets.left + 24 },
          pressed && styles.pressed,
        ]}>
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>

      <View style={[styles.panel, { bottom: insets.bottom + 16 }]}>
        <Text style={[styles.hint, failed && styles.failedText]}>{hint}</Text>
        <View
          style={styles.bar}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: total, now: done }}>
          {Array.from({ length: total }, (_, index) => (
            <View
              key={index}
              style={[styles.segment, index < done && (failed ? styles.segmentFailed : styles.segmentDone)]}
            />
          ))}
        </View>
      </View>

      <StoryModal
        {...STORIES[story]}
        visible={storyVisible}
        onPress={story === 'corridor' ? () => setStoryVisible(false) : returnToCorridor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#120c08' },
  back: {
    position: 'absolute',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: 'rgba(18, 12, 8, 0.85)',
  },
  pressed: { opacity: 0.6 },
  backText: { color: '#ffe0b0', fontSize: 17, fontWeight: '600' },
  panel: {
    position: 'absolute',
    left: 24,
    right: 24,
    padding: 16,
    gap: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(18, 12, 8, 0.85)',
    pointerEvents: 'none',
  },
  hint: { color: '#ffe0b0', fontSize: 16, textAlign: 'center' },
  failedText: { color: '#ff7a66' },
  bar: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#4a3627' },
  segmentDone: { backgroundColor: '#ffb347' },
  segmentFailed: { backgroundColor: '#ff4530' },
});
