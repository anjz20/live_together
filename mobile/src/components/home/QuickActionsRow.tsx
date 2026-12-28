import { Clapperboard, Dices, Gift, LucideIcon, MessageCircle, Music2, Phone } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { PressableScale } from '../ui/PressableScale';

export type QuickAction = 'chat' | 'call' | 'games' | 'watch' | 'listen' | 'gift';

const ACTIONS: { id: QuickAction; label: string; Icon: LucideIcon }[] = [
  { id: 'chat', label: 'Chat', Icon: MessageCircle },
  { id: 'call', label: 'Call', Icon: Phone },
  { id: 'watch', label: 'Watch', Icon: Clapperboard },
  { id: 'listen', label: 'Listen', Icon: Music2 },
  { id: 'games', label: 'Play', Icon: Dices },
  { id: 'gift', label: 'Gift', Icon: Gift },
];

export const QuickActionsRow: React.FC<{ onAction: (action: QuickAction) => void }> = ({ onAction }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {ACTIONS.map(({ id, label, Icon }) => (
        <PressableScale key={id} accessibilityLabel={label} onPress={() => onAction(id)} style={styles.item}>
          <Icon color={theme.colors.text} size={23} strokeWidth={1.6} />
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        </PressableScale>
      ))}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  row: { flexDirection: 'row' },
  item: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 7 },
  label: { ...Typography.caption, color: theme.colors.textSecondary },
}));
