import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { ConnectionStatus } from '../../components/games/ConnectionStatus';
import { GameButton } from '../../components/games/GameButton';
import { GameExitModal } from '../../components/games/GameExitModal';
import { GameHeader } from '../../components/games/GameHeader';
import { PlayerCard } from '../../components/games/PlayerCard';
import { TurnIndicator } from '../../components/games/TurnIndicator';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { Radii, Shadows, Spacing } from '../../theme/tokens';

const CATEGORIES = ['Romantic', 'Funny', 'Personal'] as const;
const PROMPTS = {
  Romantic: {
    truth: ['What was your favorite moment with me this month?', 'When did you first realize you loved me?'],
    dare: ['Send a 10-second voice note saying what you adore about me.', 'Write a 2-line love poem in Chat.'],
  },
  Funny: {
    truth: ['What is the funniest habit of mine you secretly love?', 'What was your most awkward date moment?'],
    dare: ['Send the funniest selfie in your camera roll right now.', 'Do your best impression of me on voice note.'],
  },
  Personal: {
    truth: ['What is one dream you want us to achieve together?', 'What makes you feel most loved?'],
    dare: ['Share one thing you are grateful for today.', 'Plan our next cozy date night right now.'],
  },
};

export const TruthOrDareScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Romantic');
  const [prompt, setPrompt] = useState('Choose Truth or Dare to draw a card!');
  const [mode, setMode] = useState<'Truth' | 'Dare' | null>(null);
  const [exitVisible, setExitVisible] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onPrompt = (data: { text: string; mode?: 'Truth' | 'Dare' }) => {
      setPrompt(data.text);
      if (data.mode) setMode(data.mode);
    };
    socket.on('game:prompt', onPrompt);
    return () => {
      socket.off('game:prompt', onPrompt);
    };
  }, []);

  const draw = (type: 'truth' | 'dare') => {
    const list = PROMPTS[category][type];
    const text = list[Math.floor(Math.random() * list.length)];
    const nextMode = type === 'truth' ? 'Truth' : 'Dare';
    setMode(nextMode);
    setPrompt(text);
    getSocket()?.emit('game:prompt', { text, mode: nextMode });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <GameHeader
        title="Truth or Dare"
        subtitle="Playful & deep prompts"
        onBack={() => setExitVisible(true)}
        rightElement={<ConnectionStatus connected={Boolean(getSocket()?.connected)} />}
      />

      <View style={styles.players}>
        <PlayerCard name={user?.displayName || 'You'} badge="Playing" isActive />
        <PlayerCard name={partner?.displayName || 'Partner'} badge="Synced" isOnline={Boolean(partner?.isOnline)} />
      </View>

      <View style={styles.cats}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity key={c} style={[styles.catPill, category === c && styles.catActive]} onPress={() => setCategory(c)}>
            <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <LinearGradient colors={['#FFFFFF', '#FAF5FF']} style={[styles.card, Shadows.soft]}>
        {mode && <TurnIndicator label={`${category} • ${mode}`} />}
        <Text style={styles.prompt}>{prompt}</Text>
      </LinearGradient>

      <View style={styles.actions}>
        <GameButton title="Truth" onPress={() => draw('truth')} />
        <GameButton title="Dare" variant="soft" onPress={() => draw('dare')} />
      </View>

      <GameExitModal visible={exitVisible} onCancel={() => setExitVisible(false)} onConfirm={() => navigation.goBack()} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF1F7', padding: Spacing.md, justifyContent: 'space-between' },
  players: { flexDirection: 'row', gap: 12 },
  cats: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  catPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radii.pill, backgroundColor: '#FFFFFF' },
  catActive: { backgroundColor: '#9333EA' },
  catText: { fontSize: 12, fontWeight: '700', color: '#7A6C82' },
  catTextActive: { color: '#FFFFFF' },
  card: { borderRadius: Radii.xl, padding: 28, minHeight: 200, alignItems: 'center', justifyContent: 'center', gap: 16 },
  prompt: { fontSize: 19, fontWeight: '700', color: '#38263D', textAlign: 'center', lineHeight: 27 },
  actions: { gap: 10, paddingBottom: 12 },
});
