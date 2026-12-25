import { Alert, Platform } from 'react-native';

export function showAlert(title: string, message: string, button: string, onPress: () => void) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    onPress();
    return;
  }
  Alert.alert(title, message, [{ text: button, onPress }], { cancelable: false });
}
