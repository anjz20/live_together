import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  name?: string;
  size?: number;
  isOnline?: boolean;
}

export const PartnerAvatar: React.FC<Props> = ({ name, size = 44, isOnline }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.blush }]}>
      <Text style={[styles.initial, { color: theme.colors.deepPurple, fontSize: size * 0.42 }]}>
        {name?.charAt(0).toUpperCase() || '❤️'}
      </Text>
      {isOnline !== undefined && (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: isOnline ? theme.colors.success : theme.colors.textSecondary,
              borderColor: theme.colors.background,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontWeight: '700' },
  dot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
});
