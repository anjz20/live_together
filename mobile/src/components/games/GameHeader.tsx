import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Shadows, Typography } from '../../theme/tokens';

interface Props {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightElement?: React.ReactNode;
}

export const GameHeader: React.FC<Props> = ({ title, subtitle, onBack, rightElement }) => (
  <View style={styles.header}>
    <TouchableOpacity style={[styles.backBtn, Shadows.card]} onPress={onBack}>
      <ArrowLeft size={18} color="#38263D" />
    </TouchableOpacity>
    <View style={styles.center}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    <View style={styles.right}>{rightElement || <View style={{ width: 38 }} />}</View>
  </View>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', flex: 1 },
  title: { ...Typography.h3, fontSize: 17, fontWeight: '800', color: '#38263D' },
  subtitle: { ...Typography.caption, fontSize: 12, color: '#7A6C82' },
  right: { minWidth: 72, alignItems: 'flex-end' },
});
