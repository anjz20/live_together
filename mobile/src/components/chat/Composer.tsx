import { ImagePlus, Send, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { HeartShape } from '../ui/Hearts';
import { IconButton } from '../ui/IconButton';
import { PressableScale } from '../ui/PressableScale';

interface Props {
  partnerName: string;
  replyingTo: { name: string; text: string } | null;
  onCancelReply: () => void;
  onSend: (text: string) => void;
  onPhoto: () => void;
  onTyping: (isTyping: boolean) => void;
}

export const Composer: React.FC<Props> = ({ partnerName, replyingTo, onCancelReply, onSend, onPhoto, onTyping }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const [text, setText] = useState('');
  const ready = text.trim().length > 0;
  useEffect(() => () => onTyping(false), [onTyping]);

  return (
    <View style={styles.box}>
      {replyingTo && (
        <View style={styles.reply}>
          <View style={styles.flex}>
            <Text style={styles.replyName}>Replying to {replyingTo.name}</Text>
            <Text style={styles.replyText} numberOfLines={1}>
              {replyingTo.text}
            </Text>
          </View>
          <IconButton label="Cancel reply" size={30} tinted onPress={onCancelReply}>
            <X size={14} color={theme.colors.violetInk} />
          </IconButton>
        </View>
      )}
      <View style={styles.row}>
        <PressableScale onPress={onPhoto} accessibilityLabel="Send a photo" style={styles.photo}>
          <ImagePlus size={21} color={theme.colors.violetInk} />
        </PressableScale>
        <TextInput
          value={text}
          onChangeText={(value) => {
            setText(value);
            onTyping(value.length > 0);
          }}
          onBlur={() => onTyping(false)}
          placeholder={`Write to ${partnerName}`}
          placeholderTextColor={theme.colors.textSecondary}
          selectionColor={theme.colors.primary}
          accessibilityLabel="Message"
          multiline
          maxLength={4000}
          style={styles.input}
        />
        <PressableScale
          accessibilityLabel={ready ? 'Send' : 'Send a heart'}
          scaleTo={0.86}
          onPress={() => {
            onSend(ready ? text.trim() : '❤️');
            setText('');
          }}
        >
          {ready ? (
            <LinearGradient colors={theme.gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.send}>
              <Send size={18} color="#FFFFFF" />
            </LinearGradient>
          ) : (
            <View style={[styles.send, styles.heart]}>
              <HeartShape size={22} color={theme.colors.primary} />
            </View>
          )}
        </PressableScale>
      </View>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  box: { borderRadius: Radii.xl + 4, padding: 6, backgroundColor: theme.colors.card, ...Shadows.soft },
  reply: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4, paddingLeft: 14, paddingRight: 6, paddingVertical: 6, borderRadius: Radii.lg, backgroundColor: theme.colors.roseTint },
  replyName: { ...Typography.caption, fontWeight: '700', color: theme.colors.roseInk },
  replyText: { ...Typography.caption, color: theme.colors.textSecondary },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  photo: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, maxHeight: 122, minHeight: 44, paddingVertical: 11, paddingHorizontal: 4, fontSize: 15.5, lineHeight: 21, color: theme.colors.text },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  heart: { backgroundColor: theme.colors.roseTint },
}));
