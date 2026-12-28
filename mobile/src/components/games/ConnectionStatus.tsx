import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../hooks/useAppStore';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

/** The socket's own state, never an assumption. */
export const ConnectionStatus: React.FC = () => {
  const { theme } = useTheme();
  const connection = useAppSelector((s) => s.live.connection);
  const live = connection === 'connected';
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: live ? theme.colors.success : theme.colors.warning }]} />
      <Text style={[styles.text, { color: theme.colors.textSecondary }]}>{live ? 'Live' : connection === 'idle' ? 'Preview' : 'Reconnecting'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { ...Typography.caption },
});
