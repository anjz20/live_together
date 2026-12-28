import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { Typography } from '../../theme/tokens';
import { Screen } from './Screen';
import { TogetherLogo } from './TogetherLogo';

/** Shared opening for the sign-in screens. */
export const AuthFrame: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({ title, subtitle, children }) => {
  const styles = useStyles();
  return (
    <Screen painted contentStyle={styles.content}>
      <View style={styles.intro}>
        <TogetherLogo size={54} />
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {children}
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  content: { justifyContent: 'center' },
  intro: { alignItems: 'center', gap: 6, marginBottom: 4 },
  title: { ...Typography.display, marginTop: 8, textAlign: 'center', color: theme.colors.text },
  subtitle: { ...Typography.body, textAlign: 'center', color: theme.colors.textSecondary },
}));
