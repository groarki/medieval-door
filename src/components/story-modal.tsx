import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  title: string;
  paragraphs: string[];
  button: string;
  onPress: () => void;
};

export function StoryModal({ visible, title, paragraphs, button, onPress }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onPress}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.title}>{title}</Text>
            {paragraphs.map((text) => (
              <Text key={text} style={styles.text}>
                {text}
              </Text>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={onPress}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
              <Text style={styles.buttonText}>{button}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '85%',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#4a3627',
    backgroundColor: '#120c08',
    overflow: 'hidden',
  },
  content: { padding: 24, gap: 16 },
  title: { color: '#ff6d2ed4', fontSize: 28, fontWeight: '700', textAlign: 'center'},
  text: { color: '#ead9c3', fontSize: 17, lineHeight: 26, textAlign: 'center' },
  button: { marginTop: 8, padding: 16, borderRadius: 10, alignItems: 'center', backgroundColor: '#6a351ed4' },
  pressed: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
