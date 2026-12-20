import { Dices } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { ConnectionStatus } from '../../components/games/ConnectionStatus';
import { GameButton } from '../../components/games/GameButton';
import { GameExitModal } from '../../components/games/GameExitModal';
import { GameHeader } from '../../components/games/GameHeader';
import { GameProgress } from '../../components/games/GameProgress';
import { GameResultModal } from '../../components/games/GameResultModal';
import { PlayerCard } from '../../components/games/PlayerCard';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { Radii, Shadows, Spacing } from '../../theme/tokens';

export const LudoScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [dice, setDice] = useState(6);
  const [steps, setSteps] = useState({ me: 0, partner: 0 });
  const [exitVisible, setExitVisible] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onDice = (data: { roll: number }) => {
      setDice(data.roll);
      setSteps((prev) => ({ ...prev, partner: Math.min(20, prev.partner + data.roll) }));
    };
    socket.on('game:dice', onDice);
    return () => {
      socket.off('game:dice', onDice);
    };
  }, []);

  const rollDice = () => {
    const roll = Math.floor(Math.random() * 6) + 1;
    setDice(roll);
    setSteps((prev) => ({ ...prev, me: Math.min(20, prev.me + roll) }));
    getSocket()?.emit('game:dice', { roll });
  };

  const winner = steps.me >= 20 ? 'You' : steps.partner >= 20 ? partner?.displayName || 'Partner' : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <GameHeader
        title="Ludo"
        subtitle="Pastel board race"
        onBack={() => setExitVisible(true)}
        rightElement={<ConnectionStatus connected={Boolean(getSocket()?.connected)} />}
      />

      <View style={styles.players}>
        <PlayerCard name={user?.displayName || 'You'} badge={`${steps.me}/20`} isActive />
        <PlayerCard name={partner?.displayName || 'Partner'} badge={`${steps.partner}/20`} isOnline={Boolean(partner?.isOnline)} />
      </View>

      <View style={[styles.board, Shadows.soft]}>
        <View style={styles.diceBox}>
          <Dices size={36} color="#9333EA" />
          <Text style={styles.diceNum}>{dice}</Text>
        </View>
        <Text style={styles.label}>Your Progress</Text>
        <GameProgress progress={steps.me / 20} />
        <Text style={styles.label}>Partner Progress</Text>
        <GameProgress progress={steps.partner / 20} />
      </View>

      <GameButton title="Roll Dice" onPress={rollDice} />

      <GameResultModal
        visible={Boolean(winner)}
        title={`${winner} Won! 🎉`}
        subtitle="First to reach home!"
        onRematch={() => setSteps({ me: 0, partner: 0 })}
        onClose={() => navigation.goBack()}
      />

      <GameExitModal visible={exitVisible} onCancel={() => setExitVisible(false)} onConfirm={() => navigation.goBack()} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF1F7', padding: Spacing.md, justifyContent: 'space-between' },
  players: { flexDirection: 'row', gap: 12 },
  board: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 24, gap: 12, alignItems: 'center' },
  diceBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F3E8FF', paddingHorizontal: 24, paddingVertical: 14, borderRadius: Radii.xl, marginBottom: 8 },
  diceNum: { fontSize: 32, fontWeight: '800', color: '#9333EA' },
  label: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '700', color: '#7A6C82' },
});
