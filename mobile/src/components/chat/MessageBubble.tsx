import { Check, CheckCheck, Clock3, RotateCcw } from 'lucide-react-native';
import React, { useRef } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { ChatMessage } from '../../hooks/useChat';
import { mediaUri } from '../../services/api';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { formatTime } from '../../utils/dates';

const DOUBLE_TAP_MS = 280;
/** Up to three emoji on their own are shown big, without a bubble. */
const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D|\p{Emoji_Modifier}|\p{Extended_Pictographic})*\s*){1,3}$/u;

interface Props {
  message: ChatMessage;
  mine: boolean;
  /** The last of a run from the same person carries the tail and the time. */
  endsRun: boolean;
  quoted?: { name: string; text: string } | null;
  maxWidth: number;
  onLove: () => void;
  onOptions: () => void;
  onOpenPhoto: (uri: string) => void;
  onRetry: () => void;
}

export const MessageBubble: React.FC<Props> = ({ message, mine, endsRun, quoted, maxWidth, onLove, onOptions, onOpenPhoto, onRetry }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const lastTap = useRef(0);
  const photo = message.photo?.uri ?? mediaUri(message.mediaUrl);
  const big = !photo && !quoted && EMOJI_ONLY.test(message.text ?? '');
  const ink = mine ? '#FFFFFF' : theme.colors.text;

  const tap = () => {
    if (message.status === 'failed') return onRetry();
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0;
      haptic('heartbeat');
      return onLove();
    }
    lastTap.current = now;
    if (photo) setTimeout(() => lastTap.current === now && onOpenPhoto(photo), DOUBLE_TAP_MS);
  };

  const content = (
    <>
      {quoted && (
        <View style={[styles.quote, { borderLeftColor: mine ? 'rgba(255,255,255,0.7)' : theme.colors.primary, backgroundColor: mine ? 'rgba(255,255,255,0.16)' : theme.colors.roseTint }]}>
          <Text style={[styles.quoteName, { color: mine ? '#FFFFFF' : theme.colors.roseInk }]}>{quoted.name}</Text>
          <Text style={[styles.quoteText, { color: mine ? 'rgba(255,255,255,0.9)' : theme.colors.textSecondary }]} numberOfLines={2}>
            {quoted.text}
          </Text>
        </View>
      )}
      {photo && <Image source={{ uri: photo }} style={[styles.photo, { width: maxWidth - 8, height: (maxWidth - 8) * 0.78 }]} resizeMode="cover" />}
      {message.text ? <Text style={big ? styles.big : [styles.text, photo ? styles.caption : null, { color: ink }]}>{message.text}</Text> : null}
    </>
  );
  const shape = [styles.bubble, photo ? styles.photoBubble : null, { maxWidth }, endsRun && (mine ? styles.tailMine : styles.tailTheirs)];

  return (
    <Animated.View entering={message.status === 'sending' ? FadeInDown.duration(180) : undefined} style={[styles.wrap, mine ? styles.mine : styles.theirs, endsRun && styles.runEnd]}>
      <Pressable
        onPress={tap}
        onLongPress={() => {
          haptic('select');
          onOptions();
        }}
        delayLongPress={260}
        accessibilityLabel={`${mine ? 'You' : 'They'}: ${message.text ?? 'photo'}, ${formatTime(message.createdAt)}`}
        accessibilityHint="Double tap and hold for reactions and more"
      >
        {big ? (
          <View style={styles.bigWrap}>{content}</View>
        ) : mine ? (
          <LinearGradient colors={theme.isDark ? ['#A9457B', '#6C39B8'] : ['#D9568F', '#8E45DB']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={shape}>
            {content}
          </LinearGradient>
        ) : (
          <View style={[shape, styles.theirBubble]}>{content}</View>
        )}
        {message.reactions.length > 0 && (
          <Animated.View entering={ZoomIn.springify().damping(11)} style={[styles.reactions, mine ? styles.reactionsMine : styles.reactionsTheirs]}>
            <Text style={styles.reactionText}>{message.reactions.map((item) => item.emoji).join('')}</Text>
          </Animated.View>
        )}
      </Pressable>
      {message.status === 'failed' ? (
        <Pressable onPress={onRetry} style={styles.meta} accessibilityRole="button" accessibilityLabel="Not sent. Tap to try again">
          <RotateCcw size={12} color={theme.colors.danger} />
          <Text style={[styles.time, { color: theme.colors.danger }]}>Not sent. Tap to try again.</Text>
        </Pressable>
      ) : endsRun ? (
        <View style={styles.meta}>
          <Text style={styles.time}>{formatTime(message.createdAt)}</Text>
          {mine &&
            (message.status === 'sending' ? (
              <Clock3 size={12} color={theme.colors.textSecondary} accessibilityLabel="Sending" />
            ) : message.readAt ? (
              <CheckCheck size={14} color={theme.colors.roseInk} accessibilityLabel="Read" />
            ) : (
              <Check size={14} color={theme.colors.textSecondary} accessibilityLabel="Sent" />
            ))}
        </View>
      ) : null}
    </Animated.View>
  );
};

const useStyles = createStyles((theme) => ({
  wrap: { marginTop: 3 },
  runEnd: { marginBottom: 8 },
  mine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { borderRadius: 21, paddingHorizontal: 15, paddingVertical: 10, gap: 6 },
  photoBubble: { padding: 4 },
  theirBubble: { backgroundColor: theme.colors.card, ...Shadows.card },
  tailMine: { borderBottomRightRadius: 6 },
  tailTheirs: { borderBottomLeftRadius: 6 },
  text: { fontSize: 15.5, lineHeight: 22 },
  caption: { paddingHorizontal: 10, paddingBottom: 6 },
  photo: { borderRadius: 17, backgroundColor: theme.colors.violetTint },
  bigWrap: { paddingVertical: 4 },
  big: { fontSize: 44, lineHeight: 56 },
  quote: { borderLeftWidth: 3, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 5 },
  quoteName: { ...Typography.caption, fontWeight: '700' },
  quoteText: { ...Typography.caption },
  reactions: { marginTop: -9, paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radii.pill, backgroundColor: theme.colors.card, ...Shadows.card },
  reactionsMine: { alignSelf: 'flex-end', marginRight: 10 },
  reactionsTheirs: { alignSelf: 'flex-start', marginLeft: 10 },
  reactionText: { fontSize: 14, lineHeight: 20 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, paddingHorizontal: 6 },
  time: { fontSize: 11, lineHeight: 15, color: theme.colors.textSecondary },
}));
