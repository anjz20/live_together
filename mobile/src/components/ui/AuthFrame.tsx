import React from 'react';
import { Text, View } from 'react-native';
import { useAppSelector } from '../../hooks/useAppStore';
import { createStyles } from '../../theme/createStyles';
import { Radii, Typography } from '../../theme/tokens';
import { Avatar } from './Avatar';
import { Screen } from './Screen';
import { TogetherLogo } from './TogetherLogo';

/** Shared opening for the sign-in screens. */
export const AuthFrame: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({ title, subtitle, children }) => {
  const styles = useStyles();
  const invite = useAppSelector((s) => s.invite.opened);
  return (
    <Screen painted contentStyle={styles.content}>
      <View style={styles.intro}>
        <TogetherLogo size={54} />
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {invite && (
        <View style={styles.invite} accessibilityLiveRegion="polite">
          <Avatar name={invite.inviterName} uri={invite.avatarUrl} size={42} />
          <Text style={styles.inviteText}>
            <Text style={styles.inviteName}>{invite.inviterName}</Text> invited you. Sign in or create your account to connect.
          </Text>
        </View>
      )}
      {children}
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  content: { justifyContent: 'center' },
  intro: { alignItems: 'center', gap: 6, marginBottom: 4 },
  title: { ...Typography.display, marginTop: 8, textAlign: 'center', color: theme.colors.text },
  subtitle: { ...Typography.body, textAlign: 'center', color: theme.colors.textSecondary },
  invite: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: Radii.lg, backgroundColor: theme.colors.card },
  inviteText: { ...Typography.label, fontWeight: '400', flex: 1, color: theme.colors.textSecondary },
  inviteName: { fontWeight: '700', color: theme.colors.text },
}));
