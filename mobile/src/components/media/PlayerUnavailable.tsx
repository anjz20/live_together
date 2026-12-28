import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Typography } from '../../theme/tokens';
import { GradientButton } from '../ui/GradientButton';

/** Shown when a source refuses to play inside other apps, or this build has no web player. */
export const PlayerUnavailable: React.FC<{ message: string; action: string; url: string }> = ({ message, action, url }) => (
  <View style={styles.wrap}>
    <Text style={styles.text}>{message}</Text>
    <GradientButton title={action} size="sm" variant="soft" onPress={() => Linking.openURL(url).catch(() => {})} />
  </View>
);

const styles = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#1C0F24' },
  text: { ...Typography.body, textAlign: 'center', color: '#F3E6FA' },
});
