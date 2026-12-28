import { Bell } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { Avatar } from '../ui/Avatar';
import { IconButton } from '../ui/IconButton';
import { PressableScale } from '../ui/PressableScale';

interface Props {
  greeting: string;
  name: string;
  avatarUrl?: string;
  unread: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
}

export const HomeHeader: React.FC<Props> = ({ greeting, name, avatarUrl, unread, onOpenNotifications, onOpenSettings }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
          {name}
        </Text>
      </View>
      <IconButton label={unread > 0 ? `Notifications, ${unread} new` : 'Notifications'} onPress={onOpenNotifications}>
        <Bell color={theme.colors.text} size={19} />
        {unread > 0 && <View style={styles.dot} />}
      </IconButton>
      <PressableScale onPress={onOpenSettings} accessibilityLabel="Profile and settings">
        <Avatar name={name} uri={avatarUrl} size={42} tone="violet" />
      </PressableScale>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  words: { flex: 1 },
  greeting: { ...Typography.label, fontWeight: '500', color: theme.colors.textSecondary },
  name: { ...Typography.h1, color: theme.colors.text },
  dot: { position: 'absolute', top: 10, right: 11, width: 9, height: 9, borderRadius: 5, borderWidth: 1.5, borderColor: theme.colors.card, backgroundColor: theme.colors.primary },
}));
