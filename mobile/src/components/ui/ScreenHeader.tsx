import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { IconButton } from './IconButton';

/** Header for pages opened on top of the tabs. */
export const ScreenHeader: React.FC<{ title: string; right?: React.ReactNode; onBack?: () => void }> = ({ title, right, onBack }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const navigation = useNavigation();
  return (
    <View style={styles.row}>
      <IconButton label="Go back" onPress={onBack ?? navigation.goBack}>
        <ArrowLeft size={19} color={theme.colors.text} />
      </IconButton>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.right}>{right}</View>
    </View>
  );
};

/** Header for the main tabs. */
export const TabHeader: React.FC<{ title: string; subtitle?: string; right?: React.ReactNode }> = ({ title, subtitle, right }) => {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text style={styles.tabTitle} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
};

export const SectionTitle: React.FC<{ title: string; action?: string; onAction?: () => void }> = ({ title, action, onAction }) => {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {action ? (
        <Text style={styles.action} onPress={onAction} accessibilityRole="button" suppressHighlighting>
          {action}
        </Text>
      ) : null}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  title: { ...Typography.h2, flex: 1, textAlign: 'center', color: theme.colors.text },
  right: { minWidth: 42, alignItems: 'flex-end' },
  tabTitle: { ...Typography.h1, color: theme.colors.text },
  subtitle: { ...Typography.label, fontWeight: '500', color: theme.colors.textSecondary, marginTop: 2 },
  section: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  sectionTitle: { ...Typography.h2, fontSize: 18, lineHeight: 24, color: theme.colors.text },
  action: { ...Typography.label, color: theme.colors.violetInk, paddingVertical: 4 },
}));
