import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { ConnectionStatus } from '../../components/games/ConnectionStatus';
import { GameButton } from '../../components/games/GameButton';
import { GameExitModal } from '../../components/games/GameExitModal';
import { GameHeader } from '../../components/games/GameHeader';
import { GameResultModal } from '../../components/games/GameResultModal';
import { PlayerCard } from '../../components/games/PlayerCard';
import { TurnIndicator } from '../../components/games/TurnIndicator';
import { WaitingAnimation } from '../../components/games/WaitingAnimation';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { Radii, Shadows, Spacing } from '../../theme/tokens';

export const TicTacToeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [winner, setWinner] = useState<string | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [exitVisible, setExitVisible] = useState(false);
  const [connected, setConnected] = useState(Boolean(getSocket()?.connected));

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onGameState = (session: any) => {
      if (session?.gameType !== 'tic_tac_toe') return;
      setWaiting(false);
      setSessionId(session._id);
      const s = session.state || {};
      if (Array.isArray(s.board)) setBoard(s.board);
      if (s.turnSymbol) setTurn(s.turnSymbol);
      setWinner(s.winner || null);
      setIsDraw(Boolean(s.isDraw));
    };
    const onError = (err: { message?: string }) => {
      if (err?.message) Alert.alert('Tic Tac Toe', err.message);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('game:state', onGameState);
    socket.on('game:error', onError);
    socket.emit('game:create', { gameType: 'tic_tac_toe' });

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('game:state', onGameState);
      socket.off('game:error', onError);
    };
  }, []);

  const playCell = (idx: number) => {
    if (board[idx] || winner || isDraw || !sessionId) return;
    getSocket()?.emit('game:ttt:move', { sessionId, index: idx });
  };

  const handleRematch = () => {
    if (sessionId) getSocket()?.emit('game:rematch', { sessionId });
  };

  const myName = user?.displayName || 'You';
  const partnerName = partner?.displayName || 'Partner';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <GameHeader
        title="Tic Tac Toe"
        subtitle="Hearts vs. Stars"
        onBack={() => setExitVisible(true)}
        rightElement={<ConnectionStatus connected={connected} />}
      />

      <View style={styles.playersRow}>
        <PlayerCard name={myName} badge="Player X" isActive={turn === 'X' && !winner && !isDraw} isOnline />
        <PlayerCard
          name={partnerName}
          badge="Player O"
          isActive={turn === 'O' && !winner && !isDraw}
          isOnline={Boolean(partner?.isOnline)}
        />
      </View>

      {waiting ? (
        <WaitingAnimation message={`Waiting for ${partnerName} to join...`} />
      ) : (
        <TurnIndicator
          label={winner ? `Winner: ${winner} 🎉` : isDraw ? "It's a Draw!" : `Current Turn: ${turn}`}
        />
      )}

      <View style={[styles.boardCard, Shadows.soft]}>
        <View style={styles.grid}>
          {board.map((cell, i) => (
            <TouchableOpacity key={i} onPress={() => playCell(i)} style={styles.cell} activeOpacity={0.75}>
              <Text style={[styles.cellText, { color: cell === 'X' ? '#9333EA' : '#E879A9' }]}>{cell || ''}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <GameButton
          title="Invite Partner"
          variant="soft"
          onPress={() => {
            setWaiting(true);
            getSocket()?.emit('game:invite', { gameType: 'tic_tac_toe' });
          }}
        />
      </View>

      <GameResultModal
        visible={Boolean(winner || isDraw)}
        title={winner ? `${winner} Wins!` : "It's a Draw!"}
        subtitle={winner ? 'What a match! Ready for another round?' : 'Evenly matched! Play again?'}
        onRematch={handleRematch}
        onClose={() => navigation.goBack()}
      />

      <GameExitModal
        visible={exitVisible}
        onCancel={() => setExitVisible(false)}
        onConfirm={() => {
          setExitVisible(false);
          navigation.goBack();
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF1F7', padding: Spacing.md, justifyContent: 'space-between' },
  playersRow: { flexDirection: 'row', gap: 12 },
  boardCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 18, alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: 258 },
  cell: {
    width: 86,
    height: 86,
    borderWidth: 1,
    borderColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontSize: 36, fontWeight: '800' },
  footer: { paddingBottom: 12 },
});
