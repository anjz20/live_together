import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { useLayout } from '../../hooks/useLayout';
import { mediaUri } from '../../services/api';
import { createStyles } from '../../theme/createStyles';
import { Radii, Typography } from '../../theme/tokens';
import { Memory } from '../../types/keepsakes';
import { formatDate } from '../../utils/dates';
import { PressableScale } from '../ui/PressableScale';
import { SectionTitle } from '../ui/ScreenHeader';

/** The latest pictures from the scrapbook, running off the edge of the page. */
export const RecentPhotos: React.FC<{ photos: Memory[]; onOpen: (id?: string) => void }> = ({ photos, onOpen }) => {
  const styles = useStyles();
  const { gutter, contentWidth } = useLayout();
  const width = Math.min(contentWidth * 0.4, 190);
  return (
    <View style={styles.wrap}>
      <SectionTitle title="Lately" action="All memories" onAction={() => onOpen()} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={[styles.strip, { paddingHorizontal: gutter }]}>
        {photos.map((memory) => (
          <PressableScale key={memory._id} onPress={() => onOpen(memory._id)} scaleTo={0.98} accessibilityLabel={`${memory.title}, ${formatDate(memory.memoryDate)}`} style={{ width }}>
            <Image source={{ uri: mediaUri(memory.imageUrl) }} style={[styles.photo, { height: width * 1.28 }]} resizeMode="cover" />
            <Text style={styles.title} numberOfLines={1}>
              {memory.title}
            </Text>
            <Text style={styles.date}>{formatDate(memory.memoryDate)}</Text>
          </PressableScale>
        ))}
      </ScrollView>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  wrap: { gap: 14 },
  strip: { gap: 12 },
  photo: { width: '100%', borderRadius: Radii.md, backgroundColor: theme.colors.skeleton },
  title: { ...Typography.label, color: theme.colors.text, marginTop: 9 },
  date: { ...Typography.caption, fontWeight: '400', color: theme.colors.textSecondary },
}));
