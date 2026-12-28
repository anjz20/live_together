import { ChevronRight } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GIFT_KINDS, GiftKind, GIFTS } from '../../components/gifts';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { Screen } from '../../components/ui/Screen';
import { ScreenHeader, SectionTitle } from '../../components/ui/ScreenHeader';
import { Sheet } from '../../components/ui/Sheet';
import { useCouple } from '../../hooks/useCouple';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api, errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { AppNotification } from '../../types/keepsakes';
import { timeAgo } from '../../utils/dates';

export const VirtualGiftsScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { partner } = useCouple();
  const { data, reload } = useResource<AppNotification[]>('/notifications', []);
  const [chosen, setChosen] = useState<GiftKind | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  useSocketEvent('gift:received', () => void reload());
  const received = useMemo(() => data.filter((item) => item.type === 'gift').slice(0, 8), [data]);

  const send = async () => {
    if (!chosen) return;
    setSending(true);
    try {
      await api.post('/relationship/gifts', { giftType: chosen, message: message.trim() });
      haptic('heartbeat');
      toast(partner.connection === 'online' ? `${partner.name} is opening it now` : `${partner.name} will find it when they come back`, 'love');
      setChosen(null);
      setMessage('');
    } catch (error) {
      toast(errorMessage(error, 'Could not send it. Try again.'), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen header={<ScreenHeader title="Gifts" />} gap={28}>
      <Text style={styles.lead}>Something small for {partner.name}</Text>
      <View>
        {GIFT_KINDS.map((kind, index) => {
          const { title, text, Icon } = GIFTS[kind];
          return (
            <PressableScale key={kind} scaleTo={0.99} onPress={() => setChosen(kind)} accessibilityLabel={`${title}. ${text}`} style={[styles.row, index > 0 && styles.divided]}>
              <Icon size={24} color={theme.colors.roseInk} strokeWidth={1.6} />
              <View style={styles.flex}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.text}>{text}</Text>
              </View>
              <ChevronRight size={17} color={theme.colors.textSecondary} strokeWidth={1.8} />
            </PressableScale>
          );
        })}
      </View>
      {received.length > 0 && (
        <View style={styles.received}>
          <SectionTitle title={`From ${partner.name}`} />
          {received.map((item) => (
            <View key={item._id} style={styles.gift}>
              <View style={styles.flex}>
                <Text style={styles.giftTitle}>{GIFTS[item.data?.giftType as GiftKind]?.title ?? item.title}</Text>
                <Text style={styles.text}>{item.body}</Text>
              </View>
              <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
            </View>
          ))}
        </View>
      )}

      <Sheet visible={Boolean(chosen)} title={chosen ? GIFTS[chosen].title : ''} onClose={() => setChosen(null)}>
        <CustomInput label="A few words (optional)" placeholder={`For ${partner.name}`} value={message} onChangeText={setMessage} maxLength={200} multiline />
        <GradientButton title={`Send to ${partner.name}`} loading={sending} onPress={send} />
      </Sheet>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  lead: { ...Typography.display, fontSize: 28, lineHeight: 37, fontWeight: '400', color: theme.colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 18 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.hairline },
  title: { ...Typography.h2, fontSize: 18, lineHeight: 25, fontWeight: '400', color: theme.colors.text },
  text: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary },
  received: { gap: 16 },
  gift: { flexDirection: 'row', gap: 14 },
  giftTitle: { ...Typography.h3, fontWeight: '600', color: theme.colors.text },
  time: { ...Typography.caption, fontWeight: '400', color: theme.colors.textSecondary },
}));
