import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radii, Shadows } from '../../theme/tokens';
import { PlayerAvatar } from './PlayerAvatar';

interface Props {
  name: string;
  badge?: string;
  isActive?: boolean;
  isOnline?: boolean;
}

export const PlayerCard: React.FC<Props> = ({ name, badge, isActive, isOnline = true }) => (
  <View style={[styles.card, Shadows.card, isActive && styles.activeCard]}>
    <PlayerAvatar name={name} isOnline={isOnline} size={38} />
    <View style={{ flex: 1 }}>
      <Text style={styles.name} numberOfLines={1}>{name}</Text>
      {badge ? <Text style={styles.badge}>{badge}</Text> : null}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.lg,
    padding: 10,
    gap: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  activeCard: { borderColor: '#9333EA', backgroundColor: '#FAF5FF' },
  name: { fontSize: 13, fontWeight: '700', color: '#38263D' },
  badge: { fontSize: 11, fontWeight: '600', color: '#9333EA' },
});
