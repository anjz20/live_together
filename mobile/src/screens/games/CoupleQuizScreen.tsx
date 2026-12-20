import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { ConnectionStatus } from '../../components/games/ConnectionStatus';
import { GameExitModal } from '../../components/games/GameExitModal';
import { GameHeader } from '../../components/games/GameHeader';
import { GameProgress } from '../../components/games/GameProgress';
import { GameResultModal } from '../../components/games/GameResultModal';
import { PlayerCard } from '../../components/games/PlayerCard';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { Radii, Shadows, Spacing } from '../../theme/tokens';

const QUESTIONS = [
  { q: 'What is our ideal weekend together?', options: ['Cozy movie marathon', 'Spontaneous road trip', 'Cooking dinner together'] },
  { q: 'Which song feels most like us?', options: ['Midnight Lavender', 'Yellow', 'Lover'] },
  { q: 'Our favorite date-night food?', options: ['Homemade ramen', 'Wood-fired pizza', 'Sushi & matcha'] },
];

export const CoupleQuizScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [exitVisible, setExitVisible] = useState(false);

  const pick = () => {
    setScore((s) => s + 1);
    if (idx + 1 < QUESTIONS.length) setIdx(idx + 1);
    else setDone(true);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <GameHeader
        title="Couple Quiz"
        subtitle={`Question ${idx + 1} of ${QUESTIONS.length}`}
        onBack={() => setExitVisible(true)}
        rightElement={<ConnectionStatus connected={Boolean(getSocket()?.connected)} />}
      />

      <GameProgress progress={(idx + 1) / QUESTIONS.length} />

      <View style={styles.players}>
        <PlayerCard name={user?.displayName || 'You'} badge={`Score: ${score}`} isActive />
        <PlayerCard name={partner?.displayName || 'Partner'} badge="Synced" isOnline={Boolean(partner?.isOnline)} />
      </View>

      <View style={[styles.card, Shadows.soft]}>
        <Text style={styles.question}>{QUESTIONS[idx].q}</Text>
        <View style={styles.options}>
          {QUESTIONS[idx].options.map((opt) => (
            <TouchableOpacity key={opt} style={styles.optBtn} onPress={pick}>
              <Text style={styles.optText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <GameResultModal
        visible={done}
        title="Quiz Complete! 🎉"
        subtitle={`You scored ${score} / ${QUESTIONS.length} together!`}
        onRematch={() => {
          setIdx(0);
          setScore(0);
          setDone(false);
        }}
        onClose={() => navigation.goBack()}
      />

      <GameExitModal visible={exitVisible} onCancel={() => setExitVisible(false)} onConfirm={() => navigation.goBack()} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF1F7', padding: Spacing.md, gap: 16 },
  players: { flexDirection: 'row', gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 22, gap: 18 },
  question: { fontSize: 19, fontWeight: '700', color: '#38263D', textAlign: 'center' },
  options: { gap: 10 },
  optBtn: { backgroundColor: '#FAF5FF', borderWidth: 1, borderColor: '#E9D5FF', borderRadius: Radii.lg, padding: 15, alignItems: 'center' },
  optText: { fontSize: 15, fontWeight: '600', color: '#38263D' },
});
