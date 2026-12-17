import { Platform, Vibration } from 'react-native';

export function triggerLightImpact(): void {
  if (Platform.OS === 'android') {
    try {
      Vibration.vibrate(8);
    } catch {
      // Ignore if vibration permission is restricted
    }
  }
}

export function triggerSelectionHaptic(): void {
  if (Platform.OS === 'android') {
    try {
      Vibration.vibrate(5);
    } catch {
      // Ignore
    }
  }
}

export function triggerSuccessHaptic(): void {
  if (Platform.OS === 'android') {
    try {
      Vibration.vibrate([0, 10, 40, 14]);
    } catch {
      // Ignore
    }
  }
}
