import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { PressableScale } from '../ui/PressableScale';

export interface Keepsake {
  key: string;
  title: string;
  detail: string;
  /** A short figure on the right, such as "3 of 12". */
  value?: string;
  /** Between 0 and 1. Drawn as a fine line under the row. */
  progress?: number;
  onPress: () => void;
}

/** A plain index of everything you keep together, with where each one stands. */
export const KeepsakeList: React.FC<{ items: Keepsake[] }> = ({ items }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  return (
    <View>
      {items.map(({ key, title, detail, value, progress, onPress }, index) => (
        <PressableScale key={key} onPress={onPress} scaleTo={0.99} accessibilityLabel={[title, value, detail].filter(Boolean).join(', ')} style={[styles.row, index > 0 && styles.divided]}>
          <View style={styles.flex}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.detail} numberOfLines={1}>
              {detail}
            </Text>
            {progress !== undefined && (
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
            )}
          </View>
          {value ? <Text style={styles.value}>{value}</Text> : null}
          <ChevronRight size={17} color={theme.colors.textSecondary} strokeWidth={1.8} />
        </PressableScale>
      ))}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 17 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.isDark ? '#5C4468' : '#DDCBD8' },
  flex: { flex: 1 },
  title: { ...Typography.h2, fontSize: 18, lineHeight: 25, fontWeight: '400', color: theme.colors.text },
  detail: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 1 },
  value: { ...Typography.label, fontWeight: '500', color: theme.colors.text, fontVariant: ['tabular-nums'] },
  track: { height: 2, borderRadius: 1, marginTop: 10, backgroundColor: theme.colors.border, overflow: 'hidden' },
  fill: { height: 2, borderRadius: 1, backgroundColor: theme.colors.roseInk },
}));
