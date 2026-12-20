import { Calendar, Sparkles } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

interface Props {
  daysTogether: number;
  daysToAnniversary: number | null;
}

export const TogetherCounterCard: React.FC<Props> = ({ daysTogether, daysToAnniversary }) => {
  const { theme } = useTheme();
  return (
    <LinearGradient
      colors={['#FFF2F8', '#F4E8FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.counterCard, Shadows.card]}
    >
      <View style={styles.counterTopRow}>
        <Text style={[styles.counterLabel, { color: theme.colors.textSecondary }]}>Together for</Text>
        {daysToAnniversary !== null && (
          <View style={styles.anniversaryPill}>
            <Calendar size={13} color="#7B3FE4" />
            <Text style={styles.anniversaryText}>{daysToAnniversary} days to anniversary</Text>
          </View>
        )}
      </View>
      <View style={styles.daysRow}>
        <Text style={[styles.daysNumber, { color: theme.colors.text }]}>
          {daysTogether} {daysTogether === 1 ? 'Day' : 'Days'}
        </Text>
        <Sparkles size={20} color="#E65D8E" />
      </View>
      <Text style={[styles.counterSub, { color: theme.colors.textSecondary }]}>
        Every day is another beautiful memory.
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  counterCard: { borderRadius: Radii.xl, padding: 24 },
  counterTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  counterLabel: { ...Typography.caption, fontSize: 13, fontWeight: '600' },
  anniversaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  anniversaryText: { fontSize: 12, fontWeight: '600', color: '#4A3B52' },
  daysRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  daysNumber: { ...Typography.h1, fontSize: 34, fontWeight: '800' },
  counterSub: { ...Typography.caption, marginTop: 6, fontSize: 13 },
});
