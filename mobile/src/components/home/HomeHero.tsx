import { Bell, ImagePlus } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { Extrapolation, FadeIn, interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { mediaUri } from '../../services/api';
import { Radii, Typography } from '../../theme/tokens';
import { Memory } from '../../types/keepsakes';
import { useLiveDescription } from '../live/LiveCoupleStatus';
import { Avatar } from '../ui/Avatar';
import { PressableScale } from '../ui/PressableScale';

interface Props {
  height: number;
  scrollY: SharedValue<number>;
  greeting: string;
  /** One of the couple's own photos. */
  photo: Memory | null;
  loading: boolean;
  daysTogether: number | null;
  daysToAnniversary: number | null;
  unread: number;
  onOpenPhoto: () => void;
  onOpenDates: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
}

/** Your own photo, edge to edge, with how long it has been written across it. */
export const HomeHero: React.FC<Props> = ({
  height, scrollY, greeting, photo, loading, daysTogether, daysToAnniversary, unread, onOpenPhoto, onOpenDates, onOpenNotifications, onOpenSettings,
}) => {
  const { insets, gutter, maxContentWidth } = useLayout();
  const { me, partner } = useCouple();
  const { mood, title, detail } = useLiveDescription();
  const uri = mediaUri(photo?.imageUrl);

  // The photo moves slower than the page, and stretches instead of leaving a gap when pulled.
  const drift = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [-height, 0, height], [-height / 2, 0, height * 0.35], Extrapolation.CLAMP) },
      { scale: interpolate(scrollY.value, [-height, 0], [2, 1], Extrapolation.CLAMP) },
    ],
  }));

  const anniversary =
    daysToAnniversary === null ? null : daysToAnniversary === 0 ? 'Happy anniversary' : `Anniversary in ${daysToAnniversary} ${daysToAnniversary === 1 ? 'day' : 'days'}`;

  return (
    <View style={{ height }}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.clip, drift]}>
        <LinearGradient colors={['#2E1D33', '#6B3F57', '#B98383']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
        {uri && <Animated.Image key={uri} entering={FadeIn.duration(500)} source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />}
      </Animated.View>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(28,16,32,0.55)', 'rgba(28,16,32,0.05)', 'rgba(28,16,32,0.12)', 'rgba(28,16,32,0.82)']}
        locations={[0, 0.28, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Pressable style={StyleSheet.absoluteFill} onPress={onOpenPhoto} accessibilityRole="imagebutton" accessibilityLabel={photo ? `Your photo, ${photo.title}` : 'Add a photo of you two'} />

      <View pointerEvents="box-none" style={[styles.column, { maxWidth: maxContentWidth, paddingHorizontal: gutter + 2, paddingTop: insets.top + 10 }]}>
        <View style={styles.top} pointerEvents="box-none">
          <View style={styles.flex} pointerEvents="none">
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
              {me.name}
            </Text>
          </View>
          <PressableScale onPress={onOpenNotifications} accessibilityLabel={unread > 0 ? `Notifications, ${unread} new` : 'Notifications'} style={styles.bell}>
            <Bell color="#FFFFFF" size={21} strokeWidth={1.7} />
            {unread > 0 && <View style={styles.dot} />}
          </PressableScale>
          <PressableScale onPress={onOpenSettings} accessibilityLabel="Profile and settings">
            <Avatar name={me.name} uri={me.avatarUrl} size={36} tone="violet" />
          </PressableScale>
        </View>

        <View style={styles.flex} pointerEvents="none" />

        {!uri && !loading && (
          <View style={styles.add} pointerEvents="none">
            <ImagePlus size={16} color="#FFFFFF" strokeWidth={1.7} />
            <Text style={styles.addText}>Add a photo of you two</Text>
          </View>
        )}
        <PressableScale onPress={onOpenDates} scaleTo={0.98} accessibilityLabel={daysTogether === null ? 'Add the day it began' : `${daysTogether} days together. Change your dates`}>
          {daysTogether === null ? (
            <Text style={styles.ask}>When did it all begin?</Text>
          ) : (
            <View style={styles.count}>
              <Text style={styles.number} numberOfLines={1} adjustsFontSizeToFit>
                {daysTogether.toLocaleString()}
              </Text>
              <View style={styles.countWords}>
                <Text style={styles.days}>{daysTogether === 1 ? 'day together' : 'days together'}</Text>
                {anniversary && <Text style={styles.anniversary}>{anniversary}</Text>}
              </View>
            </View>
          )}
        </PressableScale>

        <View style={styles.presence} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${title} ${detail}`}>
          <Avatar name={partner.name} uri={partner.avatarUrl} size={34} connection={partner.connection} pulsing={mood === 'together'} />
          <View style={styles.flex}>
            <Text style={styles.presenceTitle} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.presenceDetail} numberOfLines={1}>
              {detail}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  clip: { overflow: 'hidden' },
  column: { flex: 1, width: '100%', alignSelf: 'center', paddingBottom: 46 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  greeting: { ...Typography.label, fontWeight: '400', color: 'rgba(255,255,255,0.86)' },
  name: { ...Typography.h1, fontWeight: '400', color: '#FFFFFF' },
  bell: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF9DBE' },
  add: { flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', gap: 8, marginBottom: 14, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radii.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)' },
  addText: { ...Typography.label, fontWeight: '500', color: '#FFFFFF' },
  count: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  number: { ...Typography.display, fontSize: 76, lineHeight: 88, fontWeight: '400', letterSpacing: -2, color: '#FFFFFF', flexShrink: 1 },
  countWords: { paddingBottom: 14 },
  days: { ...Typography.body, fontSize: 16, color: '#FFFFFF' },
  anniversary: { ...Typography.caption, fontWeight: '400', color: 'rgba(255,255,255,0.8)' },
  ask: { ...Typography.display, fontWeight: '400', color: '#FFFFFF', paddingVertical: 10 },
  presence: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 12, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.4)' },
  presenceTitle: { ...Typography.label, color: '#FFFFFF' },
  presenceDetail: { ...Typography.caption, fontWeight: '400', color: 'rgba(255,255,255,0.8)' },
});
