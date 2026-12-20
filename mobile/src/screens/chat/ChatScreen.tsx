import { CheckCheck, Heart, Mic, Phone, Plus, Send, Video } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { PartnerAvatar } from '../../components/ui/PartnerAvatar';
import { api } from '../../services/api';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const ChatScreen: React.FC = () => {
  const { theme } = useTheme();
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [partnerOnline, setPartnerOnline] = useState<boolean>(partner?.isOnline ?? true);

  useEffect(() => {
    api
      .get('/chat/messages')
      .then((res) => {
        const list: any[] = res.data.data || [];
        setMessages(list);
        const unreadIds = list.filter((m) => m.senderId !== user?.id && !m.readAt).map((m) => m._id);
        if (unreadIds.length > 0) getSocket()?.emit('chat:read', unreadIds);
      })
      .catch(() => {});

    const socket = getSocket();
    if (!socket) return;

    const onNew = (msg: any) => {
      setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      if (msg.senderId !== user?.id && msg._id) {
        socket.emit('chat:read', [msg._id]);
      }
    };
    const onTyping = (data: { userId: string; isTyping: boolean }) => {
      if (data.userId !== user?.id) setPartnerTyping(data.isTyping);
    };
    const onPresence = (data: { userId: string; isOnline: boolean }) => {
      if (data.userId !== user?.id) setPartnerOnline(data.isOnline);
    };
    const onRead = (data: { messageIds: string[]; readAt: string }) => {
      setMessages((prev) =>
        prev.map((m) => (data.messageIds.includes(m._id) ? { ...m, readAt: data.readAt } : m)),
      );
    };

    socket.on('chat:new', onNew);
    socket.on('chat:typing', onTyping);
    socket.on('presence:update', onPresence);
    socket.on('chat:read', onRead);
    return () => {
      socket.off('chat:new', onNew);
      socket.off('chat:typing', onTyping);
      socket.off('presence:update', onPresence);
      socket.off('chat:read', onRead);
    };
  }, [user?.id]);

  const sendMessage = () => {
    if (!text.trim()) return;
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit('chat:send', { type: 'text', text: text.trim() });
    } else {
      api.post('/chat/messages', { type: 'text', text: text.trim() }).then((res) => {
        setMessages((prev) => [...prev, res.data.data]);
      });
    }
    setText('');
  };

  const partnerName = partner?.displayName || 'Liam';
  const statusText = partnerTyping ? 'Online • typing...' : partnerOnline ? 'Online' : 'Offline';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#FFFFFF', borderBottomColor: theme.colors.border }]}>
        <View style={styles.headerLeft}>
          <PartnerAvatar name={partnerName} isOnline={partner?.isOnline ?? true} size={42} />
          <View>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>{partnerName}</Text>
            <Text style={[styles.headerStatus, { color: theme.colors.textSecondary }]}>{statusText}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.callBtn}>
            <Phone size={18} color="#7B3FE4" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.callBtn}>
            <Video size={18} color="#7B3FE4" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item, idx) => item._id || String(idx)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.datePillWrap}>
            <View style={[styles.datePill, Shadows.card]}>
              <Text style={[styles.datePillText, { color: theme.colors.textSecondary }]}>Today</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const isMe = item.senderId === user?.id;
          const timeLabel = item.createdAt
            ? new Date(item.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
            : '';

          if (isMe) {
            return (
              <View style={styles.myWrap}>
                <LinearGradient
                  colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.bubble, styles.myBubble]}
                >
                  <Text style={styles.myText}>{item.text}</Text>
                </LinearGradient>
                <View style={styles.myMeta}>
                  <Text style={[styles.timeText, { color: theme.colors.textSecondary }]}>{timeLabel}</Text>
                  <CheckCheck size={13} color="#7B3FE4" />
                </View>
              </View>
            );
          }

          return (
            <View style={styles.partnerWrap}>
              <View style={[styles.bubble, styles.partnerBubble, Shadows.card]}>
                <Text style={{ color: theme.colors.text, fontSize: 15, lineHeight: 21 }}>{item.text}</Text>
              </View>
              <View style={styles.partnerMeta}>
                <View style={styles.reactionPill}>
                  <Heart size={11} color="#E65D8E" />
                  <Text style={styles.reactionCount}>1</Text>
                </View>
                <Text style={[styles.timeText, { color: theme.colors.textSecondary }]}>{timeLabel}</Text>
              </View>
            </View>
          );
        }}
      />

      {/* Input Bar */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.inputOuter}>
          <View style={[styles.inputPill, Shadows.card]}>
            <TouchableOpacity style={styles.plusBtn}>
              <Plus color={theme.colors.textSecondary} size={20} />
            </TouchableOpacity>
            <TextInput
              value={text}
              onChangeText={(val) => {
                setText(val);
                getSocket()?.emit('chat:typing', { isTyping: val.length > 0 });
              }}
              placeholder="Write a sweet note..."
              placeholderTextColor={theme.colors.textSecondary}
              style={[styles.input, { color: theme.colors.text }]}
            />
            <TouchableOpacity style={styles.micBtn}>
              <Mic color={theme.colors.textSecondary} size={19} />
            </TouchableOpacity>
            <TouchableOpacity onPress={sendMessage}>
              <LinearGradient
                colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.sendBtn}
              >
                <Send color="#FFFFFF" size={16} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  headerStatus: { ...Typography.caption, fontSize: 12 },
  headerActions: { flexDirection: 'row', gap: 10 },
  callBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F2EAFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: Spacing.md, gap: 12, paddingBottom: 20 },
  datePillWrap: { alignItems: 'center', marginBottom: 8 },
  datePill: { backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 5, borderRadius: Radii.pill },
  datePillText: { ...Typography.caption, fontSize: 12, fontWeight: '500' },
  bubble: { maxWidth: '78%', paddingHorizontal: 15, paddingVertical: 11, borderRadius: 20 },
  myWrap: { alignSelf: 'flex-end', alignItems: 'flex-end', gap: 4 },
  myBubble: { borderBottomRightRadius: 6 },
  myText: { color: '#FFFFFF', fontSize: 15, lineHeight: 21 },
  myMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 4 },
  partnerWrap: { alignSelf: 'flex-start', alignItems: 'flex-start', gap: 4 },
  partnerBubble: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 6 },
  partnerMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 4 },
  reactionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FCEAF2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  reactionCount: { fontSize: 11, fontWeight: '700', color: '#E65D8E' },
  timeText: { fontSize: 11 },
  inputOuter: { paddingHorizontal: Spacing.md, paddingBottom: 88, paddingTop: 6 },
  inputPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  plusBtn: { padding: 6 },
  input: { flex: 1, fontSize: 15, paddingVertical: 6 },
  micBtn: { padding: 6 },
  sendBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
