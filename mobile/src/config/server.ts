import { NativeModules, Platform, TurboModule, TurboModuleRegistry } from 'react-native';

interface SourceCode extends TurboModule {
  getConstants(): { scriptURL: string };
}

/** Replace with the deployed backend before making a release build. */
const PRODUCTION_ORIGIN = 'https://api.togetherapp.example';
const DEV_BACKEND_PORT = 5000;

/**
 * In development the backend runs on the same computer as Metro, so it is reached the same way:
 * 10.0.2.2 on an emulator, the computer's Wi-Fi address on a real phone, localhost over `adb reverse`.
 */
function devOrigin(): string {
  // The new architecture only answers through the registry. NativeModules is empty there.
  const source = TurboModuleRegistry.get<SourceCode>('SourceCode') ?? NativeModules.SourceCode;
  const scriptUrl: string | undefined = source?.getConstants?.().scriptURL;
  const host = /^https?:\/\/([^/:]+)/.exec(scriptUrl ?? '')?.[1];
  return `http://${host ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost')}:${DEV_BACKEND_PORT}`;
}

export const SERVER_ORIGIN = __DEV__ ? devOrigin() : PRODUCTION_ORIGIN;
