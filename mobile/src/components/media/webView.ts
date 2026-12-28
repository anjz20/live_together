import { TurboModuleRegistry } from 'react-native';
import type { WebView as WebViewType } from 'react-native-webview';

/**
 * The web player is native code. An app installed before it was added does not contain it, and importing
 * the library there would stop the whole app, so it is only loaded when this build has it.
 */
export const WebView: typeof WebViewType | null = TurboModuleRegistry.get('RNCWebViewModule')
  ? require('react-native-webview').WebView
  : null;

/** What desktop and mobile sites need to know this is a normal browser. */
export const PAGE_ORIGIN = 'https://together.app';
