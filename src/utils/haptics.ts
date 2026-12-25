import * as Haptics from 'expo-haptics';

// Vibration is only an extra: the game must keep working if the device has none.
const ignore = () => {};

export const vibrateStep = () =>
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignore);

export const vibrateError = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(ignore);

export const vibrateSuccess = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
