import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 62;
const TABLET_CONTENT = 620;

/** Live measurements, so rotation, split screen, tablets and small phones all lay out from the same rules. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = width < 360 || height < 680;
  const gutter = isCompact ? 14 : 18;
  const contentWidth = Math.min(width, TABLET_CONTENT) - gutter * 2;
  const usableHeight = height - insets.top - insets.bottom;

  return {
    width,
    height,
    insets,
    gutter,
    contentWidth,
    maxContentWidth: TABLET_CONTENT,
    isCompact,
    /** Largest square that still leaves `reserved` points for everything around the board. */
    boardSize: (reserved: number) => Math.floor(Math.max(220, Math.min(contentWidth, usableHeight - reserved))),
    tabBarBottom: Math.max(insets.bottom, 12),
    tabBarSpace: TAB_BAR_HEIGHT + Math.max(insets.bottom, 12) + 16,
  };
}
