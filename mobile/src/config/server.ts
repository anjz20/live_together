import { NativeModules, Platform } from 'react-native';

/** Replace with the deployed backend before making a release build. */
const PRODUCTION_ORIGIN = 'https://api.togetherapp.example';
const DEV_BACKEND_PORT = 5000;

/**
 * In development the backend runs on the same computer as Metro, so it is reached the same way:
 * 10.0.2.2 on an emulator, the computer's Wi-Fi address on a real phone, localhost over `adb reverse`.
 */
function devOrigin(): string {
  const source = NativeModules.SourceCode;
  const scriptUrl: string | undefined = source?.getConstants?.().scriptURL ?? source?.scriptURL;
  const host = /^https?:\/\/([^/:]+)/.exec(scriptUrl ?? '')?.[1];
  return `http://${host ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost')}:${DEV_BACKEND_PORT}`;
}

export const SERVER_ORIGIN = __DEV__ ? devOrigin() : PRODUCTION_ORIGIN;
