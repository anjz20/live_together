import { Dices, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { ConnectionStatus } from '../../components/games/ConnectionStatus';
import { GameButton } from '../../components/games/GameButton';
import { GameExitModal } from '../../components/games/GameExitModal';
import { GameHeader } from '../../components/games/GameHeader';
import { GameResultModal } from '../../components/games/GameResultModal';
import { PlayerCard } from '../../components/games/PlayerCard';
import { TurnIndicator } from '../../components/games/TurnIndicator';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { Radii, Shadows, Spacing } from '../../theme/tokens';

const BOARD_SIZE = Math.min(Dimensions.get('window').width - 32, 340);
const CELL = BOARD_SIZE / 15;

export const LudoScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [dice, setDice] = useState(6);
  const [turn, setTurn] = useState<'me' | 'partner'>('me');
  const [rolled, setRolled] = useState(false);
  const [myTokens, setMyTokens] = useState<number[]>([0, 0, 0, 0]); // 0 = yard, 1..57 = track
  const [partnerTokens, setPartnerTokens] = useState<number[]>([0, 0, 0, 0]);
  const [exitVisible, setExitVisible] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onDice = (data: { roll: number }) => {
      setDice(data.roll);
      setTurn('partner');
    };
    const onMove = (data: { tokenIdx: number; steps: number }) => {
      setPartnerTokens((prev) => {
        const next = [...prev];
        next[data.tokenIdx] = data.steps;
        return next;
      });
      setTurn('me');
      setRolled(false);
    };
    socket.on('game:dice', onDice);
    socket.on('game:ludo:move', onMove);
    return () => {
      socket.off('game:dice', onDice);
      socket.off('game:ludo:move', onMove);
    };
  }, []);

  const rollDice = () => {
    if (turn !== 'me' || rolled) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setDice(roll);
    setRolled(true);
    getSocket()?.emit('game:dice', { roll });
  };

  const moveToken = (idx: number) => {
    if (turn !== 'me' || !rolled) return;
    const current = myTokens[idx];
    if (current === 0 && dice !== 6) return;
    const nextPos = current === 0 ? 1 : Math.min(57, current + dice);
    setMyTokens((prev) => {
      const next = [...prev];
      next[idx] = nextPos;
      return next;
    });
    getSocket()?.emit('game:ludo:move', { tokenIdx: idx, steps: nextPos });
    setRolled(false);
    if (dice !== 6) setTurn('partner');
  };

  const myFinished = myTokens.filter((t) => t === 57).length;
  const partnerFinished = partnerTokens.filter((t) => t === 57).length;
  const winner = myFinished === 4 ? 'You' : partnerFinished === 4 ? partner?.displayName || 'Partner' : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <GameHeader
        title="Ludo"
        subtitle="Pastel Board Race"
        onBack={() => setExitVisible(true)}
        rightElement={<ConnectionStatus connected={Boolean(getSocket()?.connected)} />}
      />

      <View style={styles.players}>
        <PlayerCard name={user?.displayName || 'You'} badge={`${myFinished}/4 Home`} isActive={turn === 'me'} />
        <PlayerCard
          name={partner?.displayName || 'Partner'}
          badge={`${partnerFinished}/4 Home`}
          isActive={turn === 'partner'}
          isOnline={Boolean(partner?.isOnline)}
        />
      </View>

      <TurnIndicator label={turn === 'me' ? (rolled ? `Move a token (${dice})` : 'Your turn — Roll dice') : "Partner's turn"} />

      {/* 15x15 Pastel Ludo Board */}
      <View style={[styles.board, Shadows.soft]}>
        {/* Top Row: Pink Yard + Top Track + Lavender Yard */}
        <View style={styles.row}>
          <View style={[styles.yard, { backgroundColor: '#FCE7F3' }]}>
            <View style={styles.yardInner}>
              {myTokens.map((pos, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => moveToken(idx)}
                  style={[styles.token, { backgroundColor: '#E879A9', opacity: pos === 0 ? 1 : 0.3 }]}
                >
                  <Text style={styles.tokenText}>{pos === 0 ? idx + 1 : '✓'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.vTrack}>
            {Array.from({ length: 18 }).map((_, i) => (
              <View key={i} style={[styles.cell, i % 3 === 1 && i > 2 && { backgroundColor: '#F3E8FF' }]} />
            ))}
          </View>
          <View style={[styles.yard, { backgroundColor: '#F3E8FF' }]}>
            <View style={styles.yardInner}>
              {partnerTokens.map((pos, idx) => (
                <View key={idx} style={[styles.token, { backgroundColor: '#9333EA', opacity: pos === 0 ? 1 : 0.3 }]}>
                  <Text style={styles.tokenText}>{pos === 0 ? idx + 1 : '✓'}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Middle Row: Left Track + Center Home + Right Track */}
        <View style={styles.midRow}>
          <View style={styles.hTrack}>
            {Array.from({ length: 18 }).map((_, i) => (
              <View key={i} style={[styles.cell, i >= 6 && i <= 11 && i !== 6 && { backgroundColor: '#FCE7F3' }]}>
                {i === 1 && <Star size={8} color="#E879A9" />}
              </View>
            ))}
          </View>
          <View style={styles.centerHome}>
            <Text style={styles.homeEmoji}>👑</Text>
          </View>
          <View style={styles.hTrack}>
            {Array.from({ length: 18 }).map((_, i) => (
              <View key={i} style={[styles.cell, i >= 6 && i <= 11 && i !== 11 && { backgroundColor: '#FEF3C7' }]}>
                {i === 16 && <Star size={8} color="#F59E0B" />}
              </View>
            ))}
          </View>
        </View>

        {/* Bottom Row: Mint Yard + Bottom Track + Peach Yard */}
        <View style={styles.row}>
          <View style={[styles.yard, { backgroundColor: '#ECFDF5' }]} />
          <View style={styles.vTrack}>
            {Array.from({ length: 18 }).map((_, i) => (
              <View key={i} style={[styles.cell, i % 3 === 1 && i < 15 && { backgroundColor: '#ECFDF5' }]} />
            ))}
          </View>
          <View style={[styles.yard, { backgroundColor: '#FEF3C7' }]} />
        </View>
      </View>

      <View style={styles.controls}>
        <View style={styles.diceBadge}>
          <Dices size={22} color="#9333EA" />
          <Text style={styles.diceText}>{dice}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <GameButton title={rolled ? 'Tap a Token Above' : 'Roll Dice'} onPress={rollDice} />
        </View>
      </View>

      <GameResultModal
        visible={Boolean(winner)}
        title={`${winner} Won! 🎉`}
        subtitle="All 4 tokens reached Home!"
        onRematch={() => {
          setMyTokens([0, 0, 0, 0]);
          setPartnerTokens([0, 0, 0, 0]);
          setTurn('me');
          setRolled(false);
        }}
        onClose={() => navigation.goBack()}
      />

      <GameExitModal visible={exitVisible} onCancel={() => setExitVisible(false)} onConfirm={() => navigation.goBack()} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF1F7', padding: Spacing.md, justifyContent: 'space-between' },
  players: { flexDirection: 'row', gap: 12 },
  board: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.lg,
    overflow: 'hidden',
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  row: { flexDirection: 'row', height: CELL * 6 },
  midRow: { flexDirection: 'row', height: CELL * 3 },
  yard: { width: CELL * 6, height: CELL * 6, padding: 10, justifyContent: 'center', alignItems: 'center' },
  yardInner: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  token: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  tokenText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  vTrack: { width: CELL * 3, height: CELL * 6, flexDirection: 'row', flexWrap: 'wrap' },
  hTrack: { width: CELL * 6, height: CELL * 3, flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: CELL, height: CELL, borderWidth: 0.5, borderColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center' },
  centerHome: { width: CELL * 3, height: CELL * 3, backgroundColor: '#FAF5FF', alignItems: 'center', justifyContent: 'center' },
  homeEmoji: { fontSize: 22 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 8 },
  diceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: Radii.pill,
  },
  diceText: { fontSize: 18, fontWeight: '800', color: '#9333EA' },
});
