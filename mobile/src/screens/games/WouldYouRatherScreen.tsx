import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { ConnectionStatus } from '../../components/games/ConnectionStatus';
import { GameButton } from '../../components/games/GameButton';
import { GameExitModal } from '../../components/games/GameExitModal';
import { GameHeader } from '../../components/games/GameHeader';
import { PlayerCard } from '../../components/games/PlayerCard';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { Radii, Shadows, Spacing } from '../../theme/tokens';

const PAIRS = [
  ['Cozy movie night in', 'Midnight drive with music'],
  ['Sunrise coffee together', 'Sunset beach walk'],
  ['Cook dinner together', 'Order favorite takeout'],
];

export const WouldYouRatherScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [exitVisible, setExitVisible] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <GameHeader
        title="Would You Rather"
        subtitle="Compare choices live"
        onBack={() => setExitVisible(true)}
        rightElement={<ConnectionStatus connected={Boolean(getSocket()?.connected)} />}
      />

      <View style={styles.players}>
        <PlayerCard name={user?.displayName || 'You'} badge={choice ? 'Picked' : 'Choosing'} isActive />
        <PlayerCard name={partner?.displayName || 'Partner'} badge="Synced" isOnline={Boolean(partner?.isOnline)} />
      </View>

      <View style={styles.choices}>
        {PAIRS[idx].map((opt, i) => (
          <TouchableOpacity key={opt} onPress={() => setChoice(opt)} activeOpacity={0.85}>
            <LinearGradient
              colors={i === 0 ? ['#FCE7F3', '#FBCFE8'] : ['#F3E8FF', '#E9D5FF']}
              style={[styles.choiceCard, Shadows.card, choice === opt && styles.selected]}
            >
              <Text style={styles.choiceText}>{opt}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      <GameButton
        title="Next Question →"
        onPress={() => {
          setChoice(null);
          setIdx((idx + 1) % PAIRS.length);
        }}
      />

      <GameExitModal visible={exitVisible} onCancel={() => setExitVisible(false)} onConfirm={() => navigation.goBack()} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF1F7', padding: Spacing.md, justifyContent: 'space-between' },
  players: { flexDirection: 'row', gap: 12 },
  choices: { gap: 16 },
  choiceCard: { borderRadius: Radii.xl, padding: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  selected: { borderColor: '#9333EA' },
  choiceText: { fontSize: 18, fontWeight: '800', color: '#38263D', textAlign: 'center' },
});
