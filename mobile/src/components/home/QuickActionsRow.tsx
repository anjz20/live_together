import { Film, Gamepad2, MessageCircle, Music, Video } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

interface Props {
  onNavigate: (tab: string) => void;
}

const ACTIONS = [
  { label: 'Chat', icon: MessageCircle, tab: 'Chat', bg: '#FCEAF2', color: '#E65D8E' },
  { label: 'Call', icon: Video, tab: 'Together', bg: '#F2EAFF', color: '#7B3FE4' },
  { label: 'Games', icon: Gamepad2, tab: 'Play', bg: '#F2EAFF', color: '#7B3FE4' },
  { label: 'Music', icon: Music, tab: 'Together', bg: '#FCEAF2', color: '#E65D8E' },
  { label: 'Movie', icon: Film, tab: 'Together', bg: '#F2EAFF', color: '#7B3FE4' },
];

export const QuickActionsRow: React.FC<Props> = ({ onNavigate }) => {
  const { theme } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow}>
      {ACTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <TouchableOpacity
            key={item.label}
            style={[styles.quickItem, Shadows.card]}
            onPress={() => onNavigate(item.tab)}
          >
            <View style={[styles.quickIconBox, { backgroundColor: item.bg }]}>
              <Icon color={item.color} size={20} />
            </View>
            <Text style={[styles.quickLabel, { color: theme.colors.text }]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  quickRow: { gap: 12, paddingVertical: 2 },
  quickItem: {
    width: 76,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: Radii.lg,
    gap: 8,
  },
  quickIconBox: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { ...Typography.caption, fontWeight: '600', fontSize: 12 },
});
