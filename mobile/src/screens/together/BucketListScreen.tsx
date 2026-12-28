import { Check, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { IconButton } from '../../components/ui/IconButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { ResourceState } from '../../components/ui/ResourceState';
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
import { BucketItem } from '../../types/keepsakes';
import { formatDate } from '../../utils/dates';

export const BucketListScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { me, partner } = useCouple();
  const { data, setData, loading, error, reload, refresh, refreshing } = useResource<BucketItem[]>('/relationship/bucket-list', []);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  useSocketEvent<{ kind: string }>('relationship:updated', ({ kind }) => kind === 'bucket_list' && reload());

  const add = async () => {
    if (!title.trim()) return setProblem('Write down what you want to do.');
    setSaving(true);
    try {
      await api.post('/relationship/bucket-list', { title: title.trim(), notes: notes.trim() });
      haptic('success');
      setAdding(false);
      setTitle('');
      setNotes('');
      reload();
    } catch (err) {
      setProblem(errorMessage(err, 'Could not save it. Try again.'));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (item: BucketItem) => {
    const completed = !item.completed;
    haptic(completed ? 'success' : 'tap');
    const show = (value: Partial<BucketItem>) => setData((current) => current.map((entry) => (entry._id === item._id ? { ...entry, ...value } : entry)));
    show({ completed, completedAt: completed ? new Date().toISOString() : undefined });
    try {
      await api.patch(`/relationship/bucket-list/${item._id}/toggle`);
    } catch (err) {
      show({ completed: item.completed, completedAt: item.completedAt });
      toast(errorMessage(err, 'Could not save it. Try again.'), 'error');
    }
  };

  const open = data.filter((item) => !item.completed);
  const done = data.filter((item) => item.completed);
  const row = (item: BucketItem, index: number) => (
    <Animated.View key={item._id} layout={LinearTransition.duration(260)}>
      <PressableScale
        scaleTo={0.99}
        onPress={() => toggle(item)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.completed }}
        accessibilityLabel={item.title}
        style={[styles.row, index > 0 && styles.divided]}
      >
        <View style={[styles.box, item.completed && styles.checked]}>{item.completed && <Check size={15} color="#FFFFFF" strokeWidth={2.6} />}</View>
        <View style={styles.flex}>
          <Text style={[styles.title, item.completed && styles.done]}>{item.title}</Text>
          {item.notes ? <Text style={styles.detail}>{item.notes}</Text> : null}
          <Text style={styles.detail}>{item.completed ? `Done ${formatDate(item.completedAt)}` : `${item.createdBy === me.id ? 'Your' : `${partner.name}'s`} wish`}</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );

  return (
    <Screen
      header={
        <ScreenHeader
          title="Bucket list"
          right={
            <IconButton label="Add to the list" onPress={() => setAdding(true)}>
              <Plus size={20} color={theme.colors.text} />
            </IconButton>
          }
        />
      }
      gap={26}
      onRefresh={refresh}
      refreshing={refreshing}
    >
      <ResourceState
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={data.length === 0}
        empty={{ title: 'Everything is still ahead', text: 'The trip, the concert, the terrible karaoke. Write down the first thing you want to do together.', action: 'Add the first one', onAction: () => setAdding(true) }}
      >
        <View>
          <Text style={styles.count}>
            {done.length} of {data.length} done
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${data.length ? (done.length / data.length) * 100 : 0}%` }]} />
          </View>
        </View>
        {open.length > 0 && <View>{open.map(row)}</View>}
        {done.length > 0 && (
          <View>
            <SectionTitle title="You did it" />
            {done.map(row)}
          </View>
        )}
      </ResourceState>

      <Sheet visible={adding} title="Something to do together" onClose={() => setAdding(false)}>
        <CustomInput
          label="What is it?"
          placeholder="Watch the sunrise from the coast"
          value={title}
          maxLength={120}
          error={problem}
          onChangeText={(value) => {
            setTitle(value);
            setProblem('');
          }}
        />
        <CustomInput label="Notes (optional)" value={notes} onChangeText={setNotes} maxLength={500} multiline />
        <GradientButton title="Add to our list" loading={saving} onPress={add} />
      </Sheet>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  count: { ...Typography.display, fontSize: 28, lineHeight: 37, fontWeight: '400', color: theme.colors.text },
  track: { height: 3, borderRadius: 2, marginTop: 12, overflow: 'hidden', backgroundColor: theme.colors.border },
  fill: { height: 3, borderRadius: 2, backgroundColor: theme.colors.roseInk },
  row: { flexDirection: 'row', gap: 16, paddingVertical: 16 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.hairline },
  box: { width: 24, height: 24, marginTop: 1, borderRadius: 12, borderWidth: 1.5, borderColor: theme.colors.textSecondary, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: theme.colors.roseInk, borderColor: theme.colors.roseInk },
  title: { ...Typography.h2, fontSize: 18, lineHeight: 25, fontWeight: '400', color: theme.colors.text },
  done: { color: theme.colors.textSecondary },
  detail: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 1 },
}));
