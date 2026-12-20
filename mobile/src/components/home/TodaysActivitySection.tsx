import { Camera, ChevronRight, Film, Trophy } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

interface Props {
  onNavigate: (screen: string) => void;
}

export const TodaysActivitySection: React.FC<Props> = ({ onNavigate }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Today's activity</Text>
      <View style={styles.activityList}>
        <TouchableOpacity style={[styles.activityCard, Shadows.card]} onPress={() => onNavigate('Memories')}>
          <View style={[styles.activityIcon, { backgroundColor: '#FCEAF2' }]}>
            <Camera size={18} color="#E65D8E" />
          </View>
          <View style={styles.activityText}>
            <Text style={[styles.activityTitle, { color: theme.colors.text }]}>Share a sunset photo</Text>
            <Text style={[styles.activitySub, { color: theme.colors.textSecondary }]}>Today's couple challenge</Text>
          </View>
          <ChevronRight size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.activityCard, Shadows.card]} onPress={() => onNavigate('Together')}>
          <View style={[styles.activityIcon, { backgroundColor: '#F2EAFF' }]}>
            <Film size={18} color="#7B3FE4" />
          </View>
          <View style={styles.activityText}>
            <Text style={[styles.activityTitle, { color: theme.colors.text }]}>Past Lives — 9:00 PM</Text>
            <Text style={[styles.activitySub, { color: theme.colors.textSecondary }]}>Upcoming movie night</Text>
          </View>
          <Text style={styles.in2h}>In 2h</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.activityCard, Shadows.card]} onPress={() => onNavigate('Play')}>
          <View style={[styles.activityIcon, { backgroundColor: '#F2EAFF' }]}>
            <Trophy size={18} color="#7B3FE4" />
          </View>
          <View style={styles.activityText}>
            <Text style={[styles.activityTitle, { color: theme.colors.text }]}>Who Knows Whom Better?</Text>
            <Text style={[styles.activitySub, { color: theme.colors.textSecondary }]}>Recently played • 8/10 match</Text>
          </View>
          <ChevronRight size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: 12 },
  sectionTitle: { ...Typography.h3, fontSize: 17, fontWeight: '700', marginTop: 4 },
  activityList: { gap: 12 },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: Radii.lg,
    gap: 14,
  },
  activityIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  activityText: { flex: 1 },
  activityTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  activitySub: { ...Typography.caption, fontSize: 12, marginTop: 2 },
  in2h: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
});
