import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Avatar } from '../../components/ui/Avatar';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { ResourceState } from '../../components/ui/ResourceState';
import { Screen } from '../../components/ui/Screen';
import { ScreenHeader, SectionTitle } from '../../components/ui/ScreenHeader';
import { useCouple } from '../../hooks/useCouple';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api, errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { Typography } from '../../theme/tokens';
import { DailyQuestion, DailyQuestionData } from '../../types/keepsakes';
import { formatDay } from '../../utils/dates';

export const DailyQuestionsScreen: React.FC = () => {
  const styles = useStyles();
  const { me, partner } = useCouple();
  const { data, loading, error, reload, refresh, refreshing } = useResource<DailyQuestionData | null>('/relationship/daily-question', null);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  useSocketEvent<{ kind: string }>('relationship:updated', ({ kind }) => kind === 'daily_question' && reload());

  const today = data?.today;
  const mine = today?.answers.find((item) => item.userId === me.id);
  const theirs = today?.answers.find((item) => item.userId === partner.id);
  const past = (data?.history ?? []).filter((item) => item._id !== today?._id && item.answers.length > 0);

  const save = async () => {
    if (!draft.trim()) return setProblem('Write a few words first.');
    setSaving(true);
    try {
      await api.post('/relationship/daily-question/answer', { answer: draft.trim() });
      haptic(theirs ? 'heartbeat' : 'success');
      setEditing(false);
      await reload();
    } catch (err) {
      setProblem(errorMessage(err, 'Could not save your answer. Try again.'));
    } finally {
      setSaving(false);
    }
  };

  const answers = (question: DailyQuestion) =>
    [me, partner].map((person) => {
      const answer = question.answers.find((item) => item.userId === person.id);
      return (
        <View key={person.id} style={styles.answer}>
          <Avatar name={person.name} uri={person.avatarUrl} size={34} tone={person === me ? 'violet' : 'rose'} />
          <View style={styles.flex}>
            <Text style={styles.who}>{person === me ? 'You' : person.name}</Text>
            <Text style={answer?.answer ? styles.words : styles.muted}>{answer ? answer.answer ?? 'Answered. Write yours to read it.' : 'No answer yet'}</Text>
          </View>
        </View>
      );
    });

  return (
    <Screen header={<ScreenHeader title="Daily question" />} gap={30} onRefresh={refresh} refreshing={refreshing}>
      <ResourceState loading={loading} error={error} onRetry={reload} isEmpty={!today} empty={{ title: 'No question today', text: 'Sign in with your partner to get one every day.' }}>
        {today && (
          <View style={styles.today}>
            <Text style={styles.question}>{today.question}</Text>
            {mine && !editing ? (
              <Animated.View entering={FadeIn.duration(400)} style={styles.answers}>
                {answers(today)}
                <GradientButton
                  title="Change my answer"
                  variant="soft"
                  size="sm"
                  onPress={() => {
                    setDraft(mine.answer ?? '');
                    setEditing(true);
                  }}
                  style={styles.change}
                />
              </Animated.View>
            ) : (
              <>
                <Text style={styles.muted}>
                  {theirs ? `${partner.name} has answered. You can read it once you have written yours.` : `${partner.name} can read yours after answering too.`}
                </Text>
                <CustomInput
                  label="Your answer"
                  value={draft}
                  error={problem}
                  maxLength={1000}
                  multiline
                  onChangeText={(value) => {
                    setDraft(value);
                    setProblem('');
                  }}
                />
                <GradientButton title="Share my answer" loading={saving} onPress={save} />
              </>
            )}
          </View>
        )}
        {past.length > 0 && (
          <View>
            <SectionTitle title="Before today" />
            {past.map((item, index) => (
              <View key={item._id} style={index > 0 && styles.divided}>
                <PressableScale
                  scaleTo={0.99}
                  onPress={() => setOpen(open === item._id ? null : item._id)}
                  accessibilityState={{ expanded: open === item._id }}
                  accessibilityLabel={item.question}
                  style={styles.pastRow}
                >
                  <Text style={styles.pastQuestion}>{item.question}</Text>
                  <Text style={styles.date}>{formatDay(`${item.dateKey}T12:00:00`)}</Text>
                </PressableScale>
                {open === item._id && <View style={[styles.answers, styles.pastAnswers]}>{answers(item)}</View>}
              </View>
            ))}
          </View>
        )}
      </ResourceState>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  today: { gap: 18 },
  question: { ...Typography.display, fontSize: 30, lineHeight: 41, fontWeight: '400', color: theme.colors.text },
  answers: { gap: 20 },
  answer: { flexDirection: 'row', gap: 14 },
  who: { ...Typography.label, color: theme.colors.textSecondary },
  words: { ...Typography.body, fontSize: 16.5, lineHeight: 25, color: theme.colors.text, marginTop: 2 },
  muted: { ...Typography.body, color: theme.colors.textSecondary },
  change: { alignSelf: 'flex-start' },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.hairline },
  pastRow: { paddingVertical: 16 },
  pastQuestion: { ...Typography.h2, fontSize: 17.5, lineHeight: 25, fontWeight: '400', color: theme.colors.text },
  date: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 3 },
  pastAnswers: { paddingBottom: 20 },
}));
