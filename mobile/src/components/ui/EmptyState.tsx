import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { Typography } from '../../theme/tokens';
import { GradientButton } from './GradientButton';

interface Props {
  art?: React.ReactNode;
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<Props> = ({ art, title, text, action, onAction }) => {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      {art}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      {action && onAction ? <GradientButton title={action} onPress={onAction} size="sm" variant="soft" style={styles.button} /> : null}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  wrap: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 24, gap: 6 },
  title: { ...Typography.h2, textAlign: 'center', color: theme.colors.text, marginTop: 10 },
  text: { ...Typography.body, textAlign: 'center', color: theme.colors.textSecondary },
  button: { marginTop: 10 },
}));
