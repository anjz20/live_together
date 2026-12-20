import { Trophy } from 'lucide-react-native';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Radii, Shadows } from '../../theme/tokens';
import { GameButton } from './GameButton';
import { RematchButton } from './RematchButton';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  onRematch: () => void;
  onClose: () => void;
}

export const GameResultModal: React.FC<Props> = ({ visible, title, subtitle, onRematch, onClose }) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.overlay}>
      <View style={[styles.card, Shadows.soft]}>
        <View style={styles.badge}>
          <Trophy size={28} color="#9333EA" />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.actions}>
          <RematchButton onPress={onRematch} />
          <GameButton title="Back to Hub" variant="soft" onPress={onClose} />
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(45, 25, 53, 0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 24, alignItems: 'center', gap: 10 },
  badge: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: '#38263D', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#7A6C82', textAlign: 'center', marginBottom: 8 },
  actions: { width: '100%', gap: 10 },
});
