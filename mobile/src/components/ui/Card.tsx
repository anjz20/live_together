import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { Radii, Shadows } from '../../theme/tokens';
import { PressableScale } from './PressableScale';

interface Props {
  children: React.ReactNode;
  variant?: 'solid' | 'glass' | 'rose' | 'violet' | 'cream';
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export const Card: React.FC<Props> = ({ children, variant = 'solid', onPress, accessibilityLabel, style }) => {
  const styles = useStyles();
  const combined = [styles.base, styles[variant], style];
  if (!onPress) return <View style={combined}>{children}</View>;
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} scaleTo={0.98} style={combined}>
      {children}
    </PressableScale>
  );
};

const useStyles = createStyles((theme) => ({
  base: { borderRadius: Radii.xl, padding: 18 },
  solid: { backgroundColor: theme.colors.card, ...Shadows.card },
  // Android draws elevation through translucent surfaces, so glass relies on its edge instead of a shadow.
  glass: { backgroundColor: theme.colors.glass, borderWidth: 1, borderColor: theme.colors.glassEdge },
  rose: { backgroundColor: theme.colors.roseTint },
  violet: { backgroundColor: theme.colors.violetTint },
  cream: { backgroundColor: theme.colors.creamTint },
}));
