import { Clapperboard, Gamepad2, Gift, LucideIcon, MessageCircle, Music, Phone } from 'lucide-react-native';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { PressableScale } from '../ui/PressableScale';

export type QuickAction = 'chat' | 'call' | 'games' | 'watch' | 'listen' | 'gift';

const ACTIONS: { id: QuickAction; label: string; Icon: LucideIcon; tone: 'rose' | 'violet' }[] = [
  { id: 'chat', label: 'Chat', Icon: MessageCircle, tone: 'rose' },
  { id: 'games', label: 'Play', Icon: Gamepad2, tone: 'violet' },
  { id: 'watch', label: 'Watch', Icon: Clapperboard, tone: 'rose' },
  { id: 'listen', label: 'Listen', Icon: Music, tone: 'violet' },
  { id: 'gift', label: 'Gift', Icon: Gift, tone: 'rose' },
  { id: 'call', label: 'Call', Icon: Phone, tone: 'violet' },
];

export const QuickActionsRow: React.FC<{ onAction: (action: QuickAction) => void }> = ({ onAction }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { gutter, contentWidth } = useLayout();
  const slot = Math.max(62, contentWidth / ACTIONS.length);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter }}>
      {ACTIONS.map(({ id, label, Icon, tone }) => (
        <PressableScale key={id} accessibilityLabel={label} onPress={() => onAction(id)} style={[styles.item, { width: slot }]}>
          <View style={[styles.icon, { backgroundColor: tone === 'rose' ? theme.colors.roseTint : theme.colors.violetTint }]}>
            <Icon color={tone === 'rose' ? theme.colors.roseInk : theme.colors.violetInk} size={21} />
          </View>
          <Text style={styles.label}>{label}</Text>
        </PressableScale>
      ))}
    </ScrollView>
  );
};

const useStyles = createStyles((theme) => ({
  item: { alignItems: 'center', gap: 6 },
  icon: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  label: { ...Typography.caption, fontWeight: '600', color: theme.colors.text },
}));
