import { ArrowLeft, HelpCircle } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { IconButton } from '../ui/IconButton';
import { ConnectionStatus } from './ConnectionStatus';

interface Props {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onHelp: () => void;
}

export const GameHeader: React.FC<Props> = ({ title, subtitle, onBack, onHelp }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <IconButton label="Leave" onPress={onBack}>
        <ArrowLeft size={19} color={theme.colors.text} />
      </IconButton>
      <View style={styles.center}>
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.meta}>
          <ConnectionStatus />
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <IconButton label="How to play" onPress={onHelp}>
        <HelpCircle size={19} color={theme.colors.text} />
      </IconButton>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  center: { flex: 1, alignItems: 'center' },
  title: { ...Typography.h2, color: theme.colors.text },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  subtitle: { ...Typography.caption, color: theme.colors.textSecondary },
}));
