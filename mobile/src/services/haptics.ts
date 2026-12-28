import { PermissionsAndroid, Platform, Vibration } from 'react-native';

type Haptic = 'tap' | 'select' | 'success' | 'warning' | 'heartbeat';

/** Durations in milliseconds: wait, buzz, wait, buzz… */
const PATTERNS: Record<Haptic, number[]> = {
  tap: [0, 8],
  select: [0, 14],
  success: [0, 18, 70, 28],
  warning: [0, 30, 60, 30],
  heartbeat: [0, 22, 110, 34],
};

/**
 * Android only: React Native's built-in vibration on iOS is a fixed half-second buzz, which is not feedback.
 * An app built before VIBRATE was added to the manifest would crash on vibrate, so that is checked first.
 */
let enabled = false;
if (Platform.OS === 'android') {
  PermissionsAndroid.check('android.permission.VIBRATE' as any).then(
    (granted) => {
      enabled = granted;
    },
    () => {},
  );
}

export function haptic(kind: Haptic = 'tap'): void {
  if (enabled) Vibration.vibrate(PATTERNS[kind]);
}
