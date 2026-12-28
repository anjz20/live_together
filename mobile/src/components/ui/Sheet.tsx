import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { Radii, Shadows, Typography } from '../../theme/tokens';

interface Props {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Bottom sheet for short forms. Tapping outside, or the back gesture, closes it. */
export const Sheet: React.FC<Props> = ({ visible, title, subtitle, onClose, children }) => {
  const styles = useStyles();
  const { insets, height, maxContentWidth } = useLayout();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { maxHeight: height * 0.86, maxWidth: maxContentWidth, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <View style={styles.grabber} />
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const useStyles = createStyles((theme) => ({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: theme.colors.overlay },
  sheet: {
    width: '100%',
    alignSelf: 'center',
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: Radii.xl + 4,
    borderTopRightRadius: Radii.xl + 4,
    paddingHorizontal: 20,
    paddingTop: 10,
    ...Shadows.soft,
  },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: theme.colors.border, marginBottom: 14 },
  title: { ...Typography.h2, color: theme.colors.text },
  subtitle: { ...Typography.label, fontWeight: '500', color: theme.colors.textSecondary, marginTop: 4 },
  body: { gap: 14, paddingTop: 16, paddingBottom: 4 },
}));
