import { Lock, MailOpen, PenLine } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { IconButton } from '../../components/ui/IconButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { ResourceState } from '../../components/ui/ResourceState';
import { Screen } from '../../components/ui/Screen';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Sheet } from '../../components/ui/Sheet';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api, errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { Letter, LetterMood } from '../../types/keepsakes';
import { formatDate } from '../../utils/dates';

/** Completes "Open when…". */
const MOODS: Record<LetterMood, string> = {
  miss_me: 'you miss me',
  sad: 'you are sad',
  happy: 'you are happy',
  motivation: 'you need a push',
  anniversary: 'it is our day',
  custom: 'you feel like it',
};
const MOOD_KEYS = Object.keys(MOODS) as LetterMood[];
const BLANK = { mood: 'miss_me' as LetterMood, title: '', body: '' };

export const OpenWhenLettersScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { insets, maxContentWidth } = useLayout();
  const { me, partner } = useCouple();
  const { data, loading, error, reload, refresh, refreshing } = useResource<Letter[]>('/relationship/letters', []);
  const [box, setBox] = useState<'received' | 'sent'>('received');
  const [reading, setReading] = useState<Letter | null>(null);
  const [asking, setAsking] = useState<Letter | null>(null);
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState(BLANK);
  const [problems, setProblems] = useState<{ title?: string; body?: string }>({});
  const [busy, setBusy] = useState(false);
  useSocketEvent<{ kind: string }>('relationship:updated', ({ kind }) => kind === 'letters' && reload());

  const letters = data.filter((letter) => (box === 'received' ? letter.recipientId === me.id : letter.authorId === me.id));

  const press = (letter: Letter) => {
    if (letter.body !== null) return setReading(letter);
    setAsking(letter);
  };

  const unseal = async () => {
    if (!asking) return;
    setBusy(true);
    try {
      const res = await api.post(`/relationship/letters/${asking._id}/open`);
      haptic('heartbeat');
      setAsking(null);
      setReading(res.data.data);
      reload();
    } catch (err) {
      toast(errorMessage(err, 'Could not open it. Try again.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    const found = { title: draft.title.trim() ? undefined : 'Give it a title.', body: draft.body.trim() ? undefined : 'Write your letter first.' };
    setProblems(found);
    if (found.title || found.body) return;
    setBusy(true);
    try {
      await api.post('/relationship/letters', { promptCategory: draft.mood, title: draft.title.trim(), body: draft.body.trim() });
      haptic('success');
      toast(`Sealed for ${partner.name}`, 'love');
      setWriting(false);
      setDraft(BLANK);
      setBox('sent');
      reload();
    } catch (err) {
      setProblems({ body: errorMessage(err, 'Could not send it. Try again.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      header={
        <ScreenHeader
          title="Letters"
          right={
            <IconButton label="Write a letter" onPress={() => setWriting(true)}>
              <PenLine size={18} color={theme.colors.text} />
            </IconButton>
          }
        />
      }
      gap={22}
      onRefresh={refresh}
      refreshing={refreshing}
    >
      <SegmentedControl options={['received', 'sent'] as const} value={box} onChange={setBox} labels={{ received: 'For you', sent: `For ${partner.name}` }} />
      <ResourceState
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={letters.length === 0}
        empty={
          box === 'received'
            ? { title: 'Nothing sealed for you yet', text: `Letters from ${partner.name} wait here until the moment they were written for.` }
            : { title: 'Write one for later', text: `${partner.name} opens it on the day it is needed.`, action: 'Write a letter', onAction: () => setWriting(true) }
        }
      >
        <View>
          {letters.map((letter, index) => {
            const Icon = letter.isOpened ? MailOpen : Lock;
            const state = letter.isOpened ? `Opened ${formatDate(letter.openedAt)}` : box === 'received' ? 'Sealed' : 'Not opened yet';
            return (
              <PressableScale key={letter._id} scaleTo={0.99} onPress={() => press(letter)} accessibilityLabel={`Open when ${MOODS[letter.promptCategory]}. ${letter.title}. ${state}`} style={[styles.row, index > 0 && styles.divided]}>
                <View style={styles.flex}>
                  <Text style={styles.when}>Open when {MOODS[letter.promptCategory]}</Text>
                  <Text style={styles.detail} numberOfLines={1}>
                    {letter.title}
                  </Text>
                </View>
                <View style={styles.state}>
                  <Icon size={16} color={letter.isOpened ? theme.colors.textSecondary : theme.colors.roseInk} strokeWidth={1.8} />
                  <Text style={styles.stateText}>{state}</Text>
                </View>
              </PressableScale>
            );
          })}
        </View>
      </ResourceState>

      <Sheet visible={Boolean(asking)} title={asking ? `Open when ${MOODS[asking.promptCategory]}` : ''} subtitle={`${partner.name} will see that you opened it. It cannot be sealed again.`} onClose={() => setAsking(null)}>
        <GradientButton title="Open it now" loading={busy} onPress={unseal} />
        <GradientButton title="Keep it for later" variant="ghost" onPress={() => setAsking(null)} />
      </Sheet>

      <Sheet visible={writing} title={`A letter for ${partner.name}`} onClose={() => setWriting(false)}>
        <Text style={styles.label}>Open when</Text>
        <View style={styles.moods}>
          {MOOD_KEYS.map((mood) => (
            <PressableScale key={mood} onPress={() => setDraft({ ...draft, mood })} accessibilityState={{ selected: draft.mood === mood }} accessibilityLabel={`Open when ${MOODS[mood]}`} style={[styles.mood, draft.mood === mood && styles.chosen]}>
              <Text style={[styles.moodText, draft.mood === mood && styles.chosenText]}>{MOODS[mood]}</Text>
            </PressableScale>
          ))}
        </View>
        <CustomInput label="Title" value={draft.title} error={problems.title} maxLength={100} onChangeText={(title) => setDraft({ ...draft, title })} />
        <CustomInput label="Your letter" value={draft.body} error={problems.body} maxLength={5000} multiline onChangeText={(body) => setDraft({ ...draft, body })} />
        <GradientButton title="Seal and send" loading={busy} onPress={send} />
      </Sheet>

      <Modal visible={Boolean(reading)} animationType="slide" onRequestClose={() => setReading(null)} statusBarTranslucent>
        <View style={styles.paper}>
          <ScrollView contentContainerStyle={[styles.page, { maxWidth: maxContentWidth, paddingTop: insets.top + 44, paddingBottom: insets.bottom + 32 }]}>
            <Text style={styles.when}>Open when {reading && MOODS[reading.promptCategory]}</Text>
            <Text style={styles.title}>{reading?.title}</Text>
            <Text style={styles.body} selectable>
              {reading?.body}
            </Text>
            <Text style={styles.sign}>
              {reading?.authorId === me.id ? me.name : partner.name}, {formatDate(reading?.createdAt)}
            </Text>
            <GradientButton title="Close" variant="soft" onPress={() => setReading(null)} style={styles.close} />
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.hairline },
  when: { ...Typography.h2, fontSize: 18, lineHeight: 25, fontWeight: '400', color: theme.colors.text },
  detail: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 1 },
  state: { alignItems: 'flex-end', gap: 4, maxWidth: 110 },
  stateText: { ...Typography.caption, fontWeight: '400', color: theme.colors.textSecondary, textAlign: 'right' },
  label: { ...Typography.label, color: theme.colors.text },
  moods: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mood: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: Radii.pill, borderWidth: 1, borderColor: theme.colors.hairline },
  chosen: { borderColor: theme.colors.roseInk, backgroundColor: theme.colors.roseTint },
  moodText: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary },
  chosenText: { fontWeight: '600', color: theme.colors.roseInk },
  paper: { flex: 1, backgroundColor: theme.isDark ? '#2A1A33' : '#FFFBF5' },
  page: { width: '100%', alignSelf: 'center', paddingHorizontal: 30 },
  title: { ...Typography.display, fontWeight: '400', color: theme.colors.text, marginTop: 10, marginBottom: 26 },
  body: { ...Typography.display, fontSize: 18, lineHeight: 31, fontWeight: '400', color: theme.colors.text },
  sign: { ...Typography.body, color: theme.colors.textSecondary, marginTop: 34 },
  close: { marginTop: 40 },
}));
