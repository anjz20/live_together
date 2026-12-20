import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Radii, Shadows } from '../../theme/tokens';
import { GameButton } from './GameButton';

interface Props {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const GameExitModal: React.FC<Props> = ({ visible, onConfirm, onCancel }) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.overlay}>
      <View style={[styles.card, Shadows.soft]}>
        <Text style={styles.title}>Leave game?</Text>
        <Text style={styles.sub}>Your current game progress is saved and you can return anytime.</Text>
        <View style={styles.actions}>
          <GameButton title="Stay in game" onPress={onCancel} />
          <GameButton title="Exit" variant="soft" onPress={onConfirm} />
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(45, 25, 53, 0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 22, gap: 12 },
  title: { fontSize: 18, fontWeight: '800', color: '#38263D', textAlign: 'center' },
  sub: { fontSize: 13, color: '#7A6C82', textAlign: 'center' },
  actions: { gap: 10, marginTop: 4 },
});
