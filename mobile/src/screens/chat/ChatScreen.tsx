import { Send, Smile } from 'lucide-react-native';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { api } from '../../services/api';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Spacing } from '../../theme/tokens';

export const ChatScreen: React.FC = () => {
  const { theme } = useTheme();
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [partnerTyping, setPartnerTyping] = useState(false);

  useEffect(() => {
    api.get('/chat/messages').then((res) => setMessages(res.data.data || [])).catch(() => {});
    const socket = getSocket();
    if (!socket) return;

    const onNew = (msg: any) => setMessages((prev) => [...prev, msg]);
    const onTyping = (data: { userId: string; isTyping: boolean }) => {
      if (data.userId !== user?.id) setPartnerTyping(data.isTyping);
    };

    socket.on('chat:new', onNew);
    socket.on('chat:typing', onTyping);
    return () => {
      socket.off('chat:new', onNew);
      socket.off('chat:typing', onTyping);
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {partner?.displayName || 'Private Chat'}
        </Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
          {partnerTyping ? 'typing...' : partner?.isOnline ? 'Online' : 'Offline'}
        </Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item, idx) => item._id || String(idx)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isMe = item.senderId === user?.id;
          return (
            <View
              style={[
                styles.bubble,
                isMe
                  ? { alignSelf: 'flex-end', backgroundColor: BrandColors.deepPurple }
                  : { alignSelf: 'flex-start', backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1 },
              ]}
            >
              <Text style={{ color: isMe ? '#fff' : theme.colors.text }}>{item.text}</Text>
            </View>
          );
        }}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.inputBar, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
          <TouchableOpacity style={styles.iconBtn}>
            <Smile color={theme.colors.textSecondary} size={22} />
          </TouchableOpacity>
          <TextInput
            value={text}
            onChangeText={(val) => {
              setText(val);
              getSocket()?.emit('chat:typing', val.length > 0);
            }}
            placeholder="Write something sweet..."
            placeholderTextColor={theme.colors.textSecondary}
            style={[styles.input, { color: theme.colors.text }]}
          />
          <TouchableOpacity onPress={sendMessage} style={[styles.sendBtn, { backgroundColor: theme.colors.primary }]}>
            <Send color="#fff" size={18} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: Spacing.md, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  list: { padding: Spacing.md, gap: 8 },
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: Radii.md },
  inputBar: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, gap: 8 },
  iconBtn: { padding: 6 },
  input: { flex: 1, fontSize: 15, paddingVertical: 8 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
