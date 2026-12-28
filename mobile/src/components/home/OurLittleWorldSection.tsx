import React from 'react';
import { Image, Text, View } from 'react-native';
import { useLayout } from '../../hooks/useLayout';
import { mediaUri } from '../../services/api';
import { createStyles } from '../../theme/createStyles';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { formatDate } from '../../utils/dates';
import { DreamJarArt, EnvelopeArt, PolaroidArt } from '../art/KeepsakeArt';
import { PressableScale } from '../ui/PressableScale';
import { SectionTitle } from '../ui/ScreenHeader';

interface Props {
  memory: { title: string; imageUrl?: string; memoryDate: string } | null;
  bucketDone: number;
  bucketTotal: number;
  nextDream: string | null;
  sealedLetters: number;
  onNavigate: (screen: string) => void;
}

/** A photo pinned slightly crooked, with the jar and the letters beside it. */
export const OurLittleWorldSection: React.FC<Props> = ({ memory, bucketDone, bucketTotal, nextDream, sealedLetters, onNavigate }) => {
  const styles = useStyles();
  const { contentWidth } = useLayout();
  const photo = contentWidth * 0.46;
  const uri = mediaUri(memory?.imageUrl);
  return (
    <View style={styles.wrap}>
      <SectionTitle title="Our little world" action="All memories" onAction={() => onNavigate('Memories')} />
      <View style={styles.row}>
        <PressableScale onPress={() => onNavigate('Memories')} accessibilityLabel={memory ? `Latest memory, ${memory.title}` : 'Add your first memory'} style={[styles.polaroid, { width: photo }]}>
          <View style={[styles.photo, { height: photo * 0.86 }]}>
            {uri ? <Image source={{ uri }} style={styles.image} resizeMode="cover" /> : <PolaroidArt width={photo * 0.72} />}
          </View>
          <Text style={styles.caption} numberOfLines={1}>
            {memory?.title ?? 'Your first memory'}
          </Text>
          <Text style={styles.date}>{memory ? formatDate(memory.memoryDate) : 'Add a photo of you two'}</Text>
        </PressableScale>
        <View style={styles.side}>
          <PressableScale onPress={() => onNavigate('BucketList')} accessibilityLabel={`Bucket list, ${bucketDone} of ${bucketTotal} done`} style={[styles.small, styles.dreams]}>
            <DreamJarArt width={50} filled={bucketTotal ? bucketDone / bucketTotal : 0} />
            <View style={styles.flex}>
              <Text style={styles.title}>{bucketTotal ? `${bucketDone} of ${bucketTotal}` : 'Dreams'}</Text>
              <Text style={styles.sub} numberOfLines={2}>
                {nextDream ?? (bucketTotal ? 'All of them came true' : 'Start your bucket list')}
              </Text>
            </View>
          </PressableScale>
          <PressableScale onPress={() => onNavigate('OpenWhenLetters')} accessibilityLabel={sealedLetters ? `${sealedLetters} sealed letters` : 'Letters'} style={[styles.small, styles.letters]}>
            <EnvelopeArt width={50} />
            <View style={styles.flex}>
              <Text style={styles.title}>{sealedLetters ? `${sealedLetters} sealed` : 'Letters'}</Text>
              <Text style={styles.sub} numberOfLines={2}>
                {sealedLetters ? 'Waiting for the right moment' : 'Write one for later'}
              </Text>
            </View>
          </PressableScale>
        </View>
      </View>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  wrap: { gap: 14 },
  row: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  polaroid: { padding: 9, paddingBottom: 13, borderRadius: 8, backgroundColor: theme.isDark ? '#3E2849' : '#FFFFFF', transform: [{ rotate: '-2.5deg' }], ...Shadows.soft },
  photo: { borderRadius: 4, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.violetTint },
  image: { width: '100%', height: '100%' },
  caption: { ...Typography.h3, fontSize: 14, color: theme.colors.text, marginTop: 9 },
  date: { ...Typography.caption, color: theme.colors.textSecondary },
  side: { flex: 1, gap: 12 },
  small: { flex: 1, minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: Radii.lg, padding: 10 },
  dreams: { backgroundColor: theme.colors.creamTint },
  letters: { backgroundColor: theme.colors.roseTint },
  flex: { flex: 1 },
  title: { ...Typography.h3, color: theme.colors.text },
  sub: { ...Typography.caption, color: theme.colors.textSecondary },
}));
