import { ImagePlus, Plus, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CustomInput } from '../../components/ui/CustomInput';
import { DateField } from '../../components/ui/DateField';
import { GradientButton } from '../../components/ui/GradientButton';
import { IconButton } from '../../components/ui/IconButton';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { PressableScale } from '../../components/ui/PressableScale';
import { ResourceState } from '../../components/ui/ResourceState';
import { Screen } from '../../components/ui/Screen';
import { SectionTitle, TabHeader } from '../../components/ui/ScreenHeader';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Sheet } from '../../components/ui/Sheet';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api, errorMessage, mediaUri } from '../../services/api';
import { haptic } from '../../services/haptics';
import { Photo, pickPhoto, postForm } from '../../services/photos';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { Memory } from '../../types/keepsakes';
import { formatDate } from '../../utils/dates';

type Mode = 'grid' | 'timeline' | 'albums';
const DEFAULT_ALBUM = 'Our Favorites';
/** Uneven heights keep the wall of photos from looking like a table. */
const RATIOS = [1.28, 1, 1.05, 1.34, 1.15];
const GAP = 10;

export const MemoriesScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { contentWidth, insets, width: windowWidth, height: windowHeight } = useLayout();
  const { me, partner } = useCouple();
  const { data, setData, loading, error, reload, refresh, refreshing } = useResource<Memory[]>('/memories', []);
  const [view, setView] = useState<Mode>('grid');
  const [album, setAlbum] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', caption: '', album: '' });
  const [date, setDate] = useState<Date>(() => new Date());
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  useSocketEvent<{ kind: string }>('relationship:updated', ({ kind }) => kind === 'memories' && reload());

  // Opened from Home, either on one photo or straight into adding the first.
  const params: { open?: string; add?: boolean } | undefined = route.params;
  useEffect(() => {
    if (params?.open) setOpenId(params.open);
    if (params?.add) setAdding(true);
    if (params?.open || params?.add) navigation.setParams({ open: undefined, add: undefined });
  }, [navigation, params]);

  const shown = useMemo(() => (album ? data.filter((memory) => memory.album === album) : data), [album, data]);
  const albums = useMemo(() => {
    const groups = new Map<string, Memory[]>();
    data.forEach((memory) => groups.set(memory.album, [...(groups.get(memory.album) ?? []), memory]));
    return [...groups.entries()];
  }, [data]);
  const months = useMemo(() => {
    const groups = new Map<string, Memory[]>();
    data.forEach((memory) => {
      const month = new Date(memory.memoryDate).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      groups.set(month, [...(groups.get(month) ?? []), memory]);
    });
    return [...groups.entries()];
  }, [data]);
  const current = data.find((memory) => memory._id === openId);
  const half = (contentWidth - GAP) / 2;

  const save = async () => {
    if (!form.title.trim()) return setProblem('Give this memory a name.');
    setSaving(true);
    try {
      await postForm(
        '/memories',
        { title: form.title.trim(), caption: form.caption.trim() || undefined, album: form.album.trim() || DEFAULT_ALBUM, memoryDate: date.toISOString() },
        photo && { field: 'image', file: photo },
      );
      haptic('success');
      setAdding(false);
      setForm({ title: '', caption: '', album: '' });
      setPhoto(null);
      setDate(new Date());
      reload();
    } catch (err) {
      setProblem(errorMessage(err, 'Could not save it. Try again.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!current) return;
    setDeleting(false);
    try {
      await api.delete(`/memories/${current._id}`);
      setOpenId(null);
      setData((list) => list.filter((memory) => memory._id !== current._id));
    } catch (err) {
      toast(errorMessage(err, 'Could not delete it. Try again.'), 'error');
    }
  };

  const tile = (memory: Memory, width: number, ratio: number) => (
    <PressableScale key={memory._id} onPress={() => setOpenId(memory._id)} scaleTo={0.98} accessibilityLabel={`${memory.title}, ${formatDate(memory.memoryDate)}`} style={{ width }}>
      {memory.imageUrl ? (
        <Image source={{ uri: mediaUri(memory.imageUrl) }} style={[styles.photo, { height: width * ratio }]} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.note, { minHeight: width * 0.8 }]}>
          <Text style={styles.noteTitle}>{memory.title}</Text>
          {memory.caption ? (
            <Text style={styles.detail} numberOfLines={4}>
              {memory.caption}
            </Text>
          ) : null}
        </View>
      )}
    </PressableScale>
  );

  const wall = (
    <View style={styles.wall}>
      {[0, 1].map((column) => (
        <View key={column} style={styles.column}>
          {shown.map((memory, index) => (index % 2 === column ? tile(memory, half, RATIOS[index % RATIOS.length]) : null))}
        </View>
      ))}
    </View>
  );

  return (
    <Screen
      tabbed
      header={
        <TabHeader
          title="Memories"
          right={
            <IconButton label="Add a memory" onPress={() => setAdding(true)}>
              <Plus size={20} color={theme.colors.text} />
            </IconButton>
          }
        />
      }
      onRefresh={refresh}
      refreshing={refreshing}
    >
      <ResourceState
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={data.length === 0}
        skeleton={
          <View style={styles.wall}>
            {[0, 1].map((column) => (
              <View key={column} style={styles.column}>
                <LoadingSkeleton width={half} height={half * RATIOS[column]} radius={Radii.md} />
                <LoadingSkeleton width={half} height={half * RATIOS[column + 2]} radius={Radii.md} />
              </View>
            ))}
          </View>
        }
        empty={{ title: 'Your story starts here', text: `Add the first photo or moment. ${partner.name} sees it right away.`, action: 'Add a memory', onAction: () => setAdding(true) }}
      >
        <SegmentedControl
          options={['grid', 'timeline', 'albums'] as const}
          value={view}
          labels={{ grid: 'All', timeline: 'Timeline', albums: 'Albums' }}
          onChange={(next) => {
            setView(next);
            setAlbum(null);
          }}
        />
        {view === 'grid' && wall}
        {view === 'timeline' &&
          months.map(([month, list]) => (
            <View key={month} style={styles.month}>
              <SectionTitle title={month} />
              {list.map((memory) => (
                <PressableScale key={memory._id} onPress={() => setOpenId(memory._id)} scaleTo={0.99} accessibilityLabel={`${memory.title}, ${formatDate(memory.memoryDate)}`} style={styles.moment}>
                  {memory.imageUrl ? <Image source={{ uri: mediaUri(memory.imageUrl) }} style={styles.thumb} /> : null}
                  <View style={styles.flex}>
                    <Text style={styles.momentTitle}>{memory.title}</Text>
                    {memory.caption ? (
                      <Text style={styles.detail} numberOfLines={2}>
                        {memory.caption}
                      </Text>
                    ) : null}
                    <Text style={styles.date}>{formatDate(memory.memoryDate)}</Text>
                  </View>
                </PressableScale>
              ))}
            </View>
          ))}
        {view === 'albums' &&
          (album ? (
            <>
              <SectionTitle title={album} action="All albums" onAction={() => setAlbum(null)} />
              {wall}
            </>
          ) : (
            <View style={styles.albums}>
              {albums.map(([name, list]) => {
                const cover = list.find((memory) => memory.imageUrl);
                return (
                  <PressableScale key={name} onPress={() => setAlbum(name)} scaleTo={0.98} accessibilityLabel={`${name}, ${list.length}`} style={{ width: half }}>
                    {cover ? <Image source={{ uri: mediaUri(cover.imageUrl) }} style={[styles.photo, { height: half }]} /> : <View style={[styles.photo, { height: half }]} />}
                    <Text style={styles.albumName} numberOfLines={1}>
                      {name}
                    </Text>
                    <Text style={styles.detail}>{list.length === 1 ? '1 memory' : `${list.length} memories`}</Text>
                  </PressableScale>
                );
              })}
            </View>
          ))}
      </ResourceState>

      <Modal visible={Boolean(current)} animationType="fade" onRequestClose={() => setOpenId(null)} statusBarTranslucent>
        <View style={styles.viewer}>
          <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }} bounces={false}>
            {current?.imageUrl ? (
              <Image source={{ uri: mediaUri(current.imageUrl) }} style={{ width: windowWidth, height: windowHeight * 0.68, marginTop: insets.top }} resizeMode="contain" />
            ) : (
              <View style={{ height: insets.top + 80 }} />
            )}
            <View style={styles.words}>
              <Text style={styles.viewerTitle}>{current?.title}</Text>
              {current?.caption ? <Text style={styles.viewerText}>{current.caption}</Text> : null}
              <Text style={styles.viewerDate}>
                {formatDate(current?.memoryDate)}, {current?.album}. Added by {current?.authorId === me.id ? 'you' : partner.name}
              </Text>
            </View>
          </ScrollView>
          <View style={[styles.tools, { top: insets.top + 8 }]}>
            <PressableScale onPress={() => setOpenId(null)} accessibilityLabel="Close" style={styles.tool}>
              <X size={21} color="#FFFFFF" />
            </PressableScale>
            <PressableScale onPress={() => setDeleting(true)} accessibilityLabel="Delete this memory" style={styles.tool}>
              <Trash2 size={19} color="#FFFFFF" />
            </PressableScale>
          </View>
        </View>
        <Sheet visible={deleting} title="Delete this memory?" subtitle={`It disappears for you and ${partner.name}, and cannot be brought back.`} onClose={() => setDeleting(false)}>
          <GradientButton title="Delete it" onPress={remove} />
          <GradientButton title="Keep it" variant="ghost" onPress={() => setDeleting(false)} />
        </Sheet>
      </Modal>

      <Sheet visible={adding} title="A new memory" onClose={() => setAdding(false)}>
        <PressableScale onPress={async () => setPhoto((await pickPhoto()) ?? photo)} scaleTo={0.99} accessibilityLabel={photo ? 'Choose another photo' : 'Choose a photo'} style={styles.picker}>
          {photo ? (
            <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <>
              <ImagePlus size={24} color={theme.colors.roseInk} strokeWidth={1.6} />
              <Text style={styles.pickerText}>Choose a photo</Text>
            </>
          )}
        </PressableScale>
        <CustomInput
          label="What was it?"
          value={form.title}
          error={problem}
          maxLength={100}
          onChangeText={(title) => {
            setForm({ ...form, title });
            setProblem('');
          }}
        />
        <CustomInput label="A few words (optional)" value={form.caption} maxLength={500} multiline onChangeText={(caption) => setForm({ ...form, caption })} />
        <DateField label="When" value={date} onChange={setDate} max={new Date()} />
        <CustomInput label="Album (optional)" placeholder={DEFAULT_ALBUM} value={form.album} maxLength={60} onChangeText={(name) => setForm({ ...form, album: name })} />
        <GradientButton title="Save it" loading={saving} onPress={save} />
      </Sheet>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  wall: { flexDirection: 'row', gap: GAP },
  column: { flex: 1, gap: GAP },
  photo: { width: '100%', borderRadius: Radii.md, backgroundColor: theme.colors.skeleton },
  note: { justifyContent: 'center', gap: 6, padding: 16, backgroundColor: theme.colors.creamTint },
  noteTitle: { ...Typography.h2, fontSize: 19, lineHeight: 26, fontWeight: '400', color: theme.colors.text },
  month: { gap: 14, marginTop: 6 },
  moment: { flexDirection: 'row', gap: 16 },
  thumb: { width: 92, height: 112, borderRadius: Radii.sm, backgroundColor: theme.colors.skeleton },
  momentTitle: { ...Typography.h2, fontSize: 18, lineHeight: 25, fontWeight: '400', color: theme.colors.text },
  detail: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary },
  date: { ...Typography.caption, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 6 },
  albums: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 20 },
  albumName: { ...Typography.h3, fontWeight: '600', color: theme.colors.text, marginTop: 9 },
  viewer: { flex: 1, backgroundColor: '#150C1A' },
  words: { paddingHorizontal: 24, paddingTop: 20, gap: 8 },
  viewerTitle: { ...Typography.h1, fontWeight: '400', color: '#FFFFFF' },
  viewerText: { ...Typography.body, color: 'rgba(255,255,255,0.88)' },
  viewerDate: { ...Typography.label, fontWeight: '400', color: 'rgba(255,255,255,0.68)' },
  tools: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  tool: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(21,12,26,0.6)' },
  picker: { height: 168, borderRadius: Radii.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.colors.roseTint },
  pickerText: { ...Typography.label, color: theme.colors.roseInk },
}));
