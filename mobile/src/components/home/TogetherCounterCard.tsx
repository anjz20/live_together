import { CalendarHeart } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { LiveCoupleStatus } from '../live/LiveCoupleStatus';
import { PressableScale } from '../ui/PressableScale';

interface Props {
  daysTogether: number | null;
  daysToAnniversary: number | null;
  onSetDates: () => void;
}

/** The two of you right now, over all the days that led here. */
export const TogetherCounterCard: React.FC<Props> = ({ daysTogether, daysToAnniversary, onSetDates }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  return (
    <LinearGradient colors={theme.gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <LiveCoupleStatus />
      <PressableScale onPress={onSetDates} scaleTo={0.98} accessibilityLabel={daysTogether === null ? 'Add the day your story began' : `${daysTogether} days together. Change your dates`} style={styles.count}>
        {daysTogether === null ? (
          <>
            <CalendarHeart size={20} color={theme.colors.roseInk} />
            <Text style={styles.invite}>Add the day your story began</Text>
          </>
        ) : (
          <>
            <Text style={styles.number}>{daysTogether.toLocaleString()}</Text>
            <View style={styles.flex}>
              <Text style={styles.label}>{daysTogether === 1 ? 'day together' : 'days together'}</Text>
              <Text style={styles.sub}>
                {daysToAnniversary === null ? 'and counting' : daysToAnniversary === 0 ? 'Happy anniversary!' : `${daysToAnniversary} ${daysToAnniversary === 1 ? 'day' : 'days'} to your anniversary`}
              </Text>
            </View>
          </>
        )}
      </PressableScale>
    </LinearGradient>
  );
};

const useStyles = createStyles((theme) => ({
  card: { borderRadius: Radii.xl + 6, paddingHorizontal: 18, paddingTop: 22, paddingBottom: 14, gap: 18 },
  flex: { flex: 1 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: Radii.xl, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: theme.colors.glass },
  number: { ...Typography.display, fontSize: 38, lineHeight: 48, color: theme.colors.roseInk },
  label: { ...Typography.h3, color: theme.colors.text },
  sub: { ...Typography.caption, color: theme.colors.textSecondary },
  invite: { ...Typography.h3, flex: 1, color: theme.colors.text, paddingVertical: 8 },
}));
