import { Phone, Reply, Trash2, Video } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { FlatList, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { EnvelopeArt } from '../../components/art/KeepsakeArt';
import { Composer } from '../../components/chat/Composer';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { TypingBubble } from '../../components/chat/TypingBubble';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { IconButton } from '../../components/ui/IconButton';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { PressableScale } from '../../components/ui/PressableScale';
import { Screen } from '../../components/ui/Screen';
import { Sheet } from '../../components/ui/Sheet';
import { useAppDispatch } from '../../hooks/useAppStore';
import { ChatMessage, useChat } from '../../hooks/useChat';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { startCall } from '../../services/calls';
import { pickPhoto } from '../../services/photos';
import { toast } from '../../services/toast';
import { CallType } from '../../store/callSlice';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { formatDay, timeAgo } from '../../utils/dates';

const REACTIONS = ['❤️', '😂', '😍', '🥺', '😮', '👍'];
const RUN_GAP_MS = 5 * 60 * 1000;
const sameDay = (a?: ChatMessage, b?: ChatMessage) => Boolean(a && b && new Date(a.createdAt).toDateString() === new Date(b.createdAt).toDateString());
const summary = (message: { text?: string; type: string }) => message.text || (message.type === 'image' ? 'Photo' : 'Message');

export const ChatScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const { contentWidth } = useLayout();
  const { me, partner, partnerLive, connection, isPreview } = useCouple();
  const chat = useChat();
  const [chosen, setChosen] = useState<ChatMessage | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const { messages } = chat;
  const typing = Boolean(partnerLive?.isTyping);
  const nameOf = (id: string) => (id === me.id ? 'You' : partner.name);

  const status = typing
    ? 'typing…'
    : partner.connection === 'online'
      ? 'Online now'
      : partner.connection === 'reconnecting'
        ? 'Reconnecting…'
        : partner.lastSeen
          ? `Last here ${timeAgo(partner.lastSeen)}`
          : 'Offline';

  const ring = (type: CallType) => {
    if (connection !== 'connected') return toast(isPreview ? 'Sign in with your partner to call them' : 'You are offline right now');
    startCall(dispatch, type);
  };

  const quoteFor = (message: ChatMessage) => {
    if (!message.replyTo) return null;
    const original = typeof message.replyTo === 'string' ? messages.find((item) => item._id === message.replyTo) : message.replyTo;
    return original ? { name: nameOf(original.senderId), text: summary(original) } : { name: 'Earlier message', text: 'No longer here' };
  };

  const { send } = chat;
  const sendPhoto = useCallback(async () => {
    if (isPreview) return toast('This is a preview. Sign in to send photos.');
    const picked = await pickPhoto();
    if (picked) send({ photo: picked });
  }, [isPreview, send]);

  const renderItem = ({ item, index }: { item: ChatMessage; index: number }) => {
    // The list is upside down: the next index is the older message.
    const older = messages[index + 1];
    const newer = messages[index - 1];
    const endsRun = !newer || newer.senderId !== item.senderId || !sameDay(newer, item) || Date.parse(newer.createdAt) - Date.parse(item.createdAt) > RUN_GAP_MS;
    return (
      <View>
        {!sameDay(older, item) && <Text style={styles.day}>{formatDay(item.createdAt)}</Text>}
        <MessageBubble
          message={item}
          mine={item.senderId === me.id}
          endsRun={endsRun}
          quoted={quoteFor(item)}
          maxWidth={Math.min(contentWidth * 0.78, 420)}
          onLove={() => chat.react(item, '❤️')}
          onOptions={() => setChosen(item)}
          onOpenPhoto={setPhoto}
          onRetry={() => chat.retry(item)}
        />
      </View>
    );
  };

  return (
    <Screen
      tabbed
      scroll={false}
      gap={0}
      header={
        <View style={styles.header}>
          <Avatar name={partner.name} uri={partner.avatarUrl} size={46} connection={partner.connection} pulsing={typing} />
          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
              {partner.name}
            </Text>
            <Text style={[styles.status, typing && styles.typing]} accessibilityLiveRegion="polite">
              {status}
            </Text>
          </View>
          <IconButton label={`Voice call ${partner.name}`} onPress={() => ring('audio')}>
            <Phone size={18} color={theme.colors.violetInk} />
          </IconButton>
          <IconButton label={`Video call ${partner.name}`} onPress={() => ring('video')}>
            <Video size={19} color={theme.colors.violetInk} />
          </IconButton>
        </View>
      }
      footer={
        <Composer
          partnerName={partner.name}
          replyingTo={replyTo ? { name: nameOf(replyTo.senderId), text: summary(replyTo) } : null}
          onCancelReply={() => setReplyTo(null)}
          onTyping={chat.setTyping}
          onPhoto={sendPhoto}
          onSend={(text) => {
            chat.send({ text, replyTo });
            setReplyTo(null);
          }}
        />
      }
    >
      {chat.loading && messages.length === 0 ? (
        <View style={styles.loading}>
          {[0.6, 0.42, 0.7, 0.5].map((share, index) => (
            <LoadingSkeleton key={index} width={contentWidth * share} height={42} radius={21} style={index % 2 ? styles.right : undefined} />
          ))}
        </View>
      ) : messages.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState
            art={<EnvelopeArt width={130} />}
            title={chat.error ? 'Your messages are out of reach' : 'The first line is yours'}
            text={chat.error ?? `Everything you and ${partner.name} write stays between the two of you.`}
            action={chat.error ? 'Try again' : undefined}
            onAction={chat.reload}
          />
        </View>
      ) : (
        <FlatList
          data={messages}
          inverted
          keyExtractor={(item) => item.clientId ?? item._id}
          renderItem={renderItem}
          onEndReached={chat.loadOlder}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ListHeaderComponent={typing ? <TypingBubble name={partner.name} /> : null}
        />
      )}

      <Sheet visible={Boolean(chosen)} title={chosen?.senderId === me.id ? 'Your message' : `${partner.name}'s message`} subtitle={chosen ? summary(chosen).slice(0, 90) : undefined} onClose={() => setChosen(null)}>
        <View style={styles.reactions}>
          {REACTIONS.map((emoji) => {
            const mine = chosen?.reactions.some((item) => item.userId === me.id && item.emoji === emoji);
            return (
              <PressableScale
                key={emoji}
                accessibilityLabel={`React with ${emoji}`}
                accessibilityState={{ selected: mine }}
                style={[styles.reaction, mine && styles.reacted]}
                onPress={() => {
                  if (chosen) chat.react(chosen, emoji);
                  setChosen(null);
                }}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </PressableScale>
            );
          })}
        </View>
        <PressableScale
          style={styles.option}
          accessibilityLabel="Reply"
          onPress={() => {
            setReplyTo(chosen);
            setChosen(null);
          }}
        >
          <Reply size={19} color={theme.colors.violetInk} />
          <Text style={styles.optionText}>Reply</Text>
        </PressableScale>
        {chosen?.senderId === me.id && (
          <PressableScale
            style={styles.option}
            accessibilityLabel="Delete for both of you"
            onPress={() => {
              if (chosen) chat.remove(chosen);
              setChosen(null);
            }}
          >
            <Trash2 size={19} color={theme.colors.danger} />
            <Text style={[styles.optionText, { color: theme.colors.danger }]}>Delete for both of you</Text>
          </PressableScale>
        )}
      </Sheet>

      <Modal visible={Boolean(photo)} transparent animationType="fade" onRequestClose={() => setPhoto(null)} statusBarTranslucent>
        <Pressable style={styles.viewer} onPress={() => setPhoto(null)} accessibilityLabel="Close photo">
          {photo && <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { ...Typography.h2, color: theme.colors.text },
  status: { ...Typography.caption, color: theme.colors.textSecondary },
  typing: { color: theme.colors.roseInk, fontWeight: '600' },
  list: { paddingVertical: 8 },
  day: { ...Typography.caption, alignSelf: 'center', marginTop: 16, marginBottom: 10, paddingHorizontal: 12, paddingVertical: 3, borderRadius: Radii.pill, overflow: 'hidden', color: theme.colors.textSecondary, backgroundColor: theme.colors.glass },
  loading: { flex: 1, justifyContent: 'flex-end', gap: 12, paddingBottom: 16 },
  right: { alignSelf: 'flex-end' },
  empty: { flex: 1, justifyContent: 'center' },
  reactions: { flexDirection: 'row', justifyContent: 'space-between' },
  reaction: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  reacted: { backgroundColor: theme.colors.roseTint },
  emoji: { fontSize: 27, lineHeight: 36 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 46 },
  optionText: { ...Typography.h3, color: theme.colors.text },
  viewer: { flex: 1, backgroundColor: 'rgba(20,10,28,0.94)' },
}));
