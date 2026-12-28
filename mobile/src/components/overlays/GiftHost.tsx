import React, { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useCouple } from '../../hooks/useCouple';
import { useCurrentRoute } from '../../hooks/useCurrentRoute';
import { useLayout } from '../../hooks/useLayout';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { openScreen } from '../../navigation/navigationRef';
import { haptic } from '../../services/haptics';
import { Typography } from '../../theme/tokens';
import { GiftKind, GIFTS } from '../gifts';
import { Avatar } from '../ui/Avatar';
import { GradientButton } from '../ui/GradientButton';
import { RisingHearts } from '../ui/Hearts';
import { PressableScale } from '../ui/PressableScale';

/** A gift takes the whole screen for a moment, wherever you are. In the middle of a game it waits until you are done. */
export const GiftHost: React.FC = () => {
  const { me, partner } = useCouple();
  const { insets, height, maxContentWidth } = useLayout();
  const route = useCurrentRoute();
  const [gifts, setGifts] = useState<{ id: number; giftType: GiftKind; message?: string }[]>([]);
  useSocketEvent<{ giftType: GiftKind; message?: string; fromUserId: string }>('gift:received', ({ giftType, message, fromUserId }) => {
    if (fromUserId === me.id || !GIFTS[giftType]) return;
    haptic('heartbeat');
    setGifts((current) => [...current, { id: Date.now(), giftType, message }]);
  });

  const gift = gifts[0];
  const inGame = Boolean(route && GAME_ROUTES.has(route));
  if (!gift || inGame) return null;
  const { sent, Icon } = GIFTS[gift.giftType];
  const close = () => setGifts((current) => current.slice(1));

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <LinearGradient colors={['#2E1D33', '#6B3F57', '#A9707A']} locations={[0, 0.6, 1]} style={styles.page}>
        <RisingHearts key={gift.id} count={gift.giftType === 'hearts' ? 34 : 12} travel={height * 0.9} />
        <View style={[styles.column, { maxWidth: maxContentWidth, paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 16) + 16 }]} accessibilityViewIsModal accessibilityLiveRegion="assertive">
          <View style={styles.middle}>
            <Animated.View entering={FadeIn.duration(500)}>
              <Avatar name={partner.name} uri={partner.avatarUrl} size={104} pulsing />
              <View style={styles.badge}>
                <Icon size={19} color="#A9386F" strokeWidth={1.9} />
              </View>
            </Animated.View>
            <Animated.Text entering={FadeInDown.delay(250).duration(500)} style={styles.title}>
              {partner.name} {sent}
            </Animated.Text>
            {gift.message ? (
              <Animated.Text entering={FadeInDown.delay(500).duration(500)} style={styles.message}>
                {gift.message}
              </Animated.Text>
            ) : null}
          </View>
          <GradientButton
            title="Send something back"
            onPress={() => {
              close();
              openScreen('VirtualGifts');
            }}
          />
          <PressableScale onPress={close} accessibilityLabel="Close" style={styles.close}>
            <Text style={styles.closeText}>Close</Text>
          </PressableScale>
        </View>
      </LinearGradient>
    </Modal>
  );
};

const GAME_ROUTES = new Set(['TicTacToe', 'TruthOrDare', 'CoupleQuiz', 'WouldYouRather', 'Ludo', 'ConnectFour', 'MemoryMatch', 'WhoKnowsWhom', 'RockPaperScissors', 'DrawAndGuess']);

const styles = StyleSheet.create({
  page: { flex: 1 },
  column: { flex: 1, width: '100%', alignSelf: 'center', paddingHorizontal: 28 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -6, bottom: -2, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF3F0' },
  title: { ...Typography.display, fontWeight: '400', color: '#FFFFFF', textAlign: 'center', marginTop: 28 },
  message: { ...Typography.body, fontSize: 17, lineHeight: 26, color: 'rgba(255,255,255,0.88)', textAlign: 'center', marginTop: 14 },
  close: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  closeText: { ...Typography.label, fontSize: 15, color: '#FFFFFF' },
});
