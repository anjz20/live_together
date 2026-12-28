import { CalendarHeart, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { formatDate } from '../../utils/dates';
import { IconButton } from './IconButton';

interface Props {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  placeholder?: string;
  /** Days after this cannot be chosen. */
  max?: Date;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Noon keeps the chosen day the same whichever time zone reads it back. */
const at = (year: number, month: number, day: number) => new Date(year, month, day, 12);

export const DateField: React.FC<Props> = ({ label, value, onChange, placeholder = 'Choose a date', max }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(() => value ?? new Date());
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const lead = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const ink = theme.colors.violetInk;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.box}>
        <Pressable
          style={styles.field}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${value ? formatDate(value) : placeholder}`}
          onPress={() => {
            haptic('tap');
            setShown(value ?? new Date());
            setOpen(!open);
          }}
        >
          <CalendarHeart size={18} color={ink} />
          <Text style={[styles.value, !value && styles.placeholder]}>{value ? formatDate(value) : placeholder}</Text>
        </Pressable>
        {open && (
          <View style={styles.calendar}>
            <View style={styles.nav}>
              <IconButton size={34} tinted label="Previous year" onPress={() => setShown(at(year - 1, month, 1))}>
                <ChevronsLeft size={17} color={ink} />
              </IconButton>
              <IconButton size={34} tinted label="Previous month" onPress={() => setShown(at(year, month - 1, 1))}>
                <ChevronLeft size={17} color={ink} />
              </IconButton>
              <Text style={styles.month}>{shown.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
              <IconButton size={34} tinted label="Next month" onPress={() => setShown(at(year, month + 1, 1))}>
                <ChevronRight size={17} color={ink} />
              </IconButton>
              <IconButton size={34} tinted label="Next year" onPress={() => setShown(at(year + 1, month, 1))}>
                <ChevronsRight size={17} color={ink} />
              </IconButton>
            </View>
            <View style={styles.grid}>
              {WEEKDAYS.map((day, index) => (
                <Text key={index} style={[styles.cell, styles.weekday]}>
                  {day}
                </Text>
              ))}
              {cells.map((day, index) => {
                if (day === null) return <View key={index} style={styles.cell} />;
                const date = at(year, month, day);
                const selected = value?.toDateString() === date.toDateString();
                const disabled = Boolean(max && date.getTime() > max.getTime() && date.toDateString() !== max.toDateString());
                return (
                  <Pressable
                    key={index}
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled }}
                    accessibilityLabel={formatDate(date)}
                    style={styles.cell}
                    onPress={() => {
                      haptic('select');
                      onChange(date);
                      setOpen(false);
                    }}
                  >
                    <View style={[styles.day, selected && styles.selected]}>
                      <Text style={[styles.dayText, disabled && styles.disabled, selected && styles.selectedText]}>{day}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  wrapper: { gap: 7 },
  label: { ...Typography.label, color: theme.colors.text, paddingHorizontal: 4 },
  box: { borderWidth: 1.5, borderColor: theme.colors.border, borderRadius: Radii.md, backgroundColor: theme.colors.card },
  field: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  value: { fontSize: 15, color: theme.colors.text },
  placeholder: { color: theme.colors.textSecondary },
  calendar: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  month: { ...Typography.h3, flex: 1, textAlign: 'center', color: theme.colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 38, alignItems: 'center', justifyContent: 'center' },
  weekday: { ...Typography.caption, textAlign: 'center', textAlignVertical: 'center', color: theme.colors.textSecondary },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: '#B94AA8' },
  dayText: { fontSize: 14, color: theme.colors.text },
  selectedText: { color: theme.colors.white, fontWeight: '700' },
  disabled: { opacity: 0.32 },
}));
