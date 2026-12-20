import { Sparkles } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Typography } from '../../theme/tokens';

interface Props {
  question: string;
  partnerName: string;
  partnerAnswered: boolean;
  onAnswer: () => void;
}

export const DailyQuestionCard: React.FC<Props> = ({ question, partnerName, partnerAnswered, onAnswer }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.card, Shadows.card]}>
      <View style={styles.questionHeader}>
        <View style={styles.questionTitleRow}>
          <View style={styles.sparkleBadge}>
            <Sparkles color="#7B3FE4" size={16} />
          </View>
          <Text style={[styles.questionCardTitle, { color: theme.colors.text }]}>Daily Love Question</Text>
        </View>
        <Text style={[styles.todayTag, { color: theme.colors.textSecondary }]}>Today</Text>
      </View>
      <Text style={[styles.questionText, { color: theme.colors.text }]}>{question}</Text>
      <View style={styles.questionFooter}>
        <Text style={[styles.answeredMeta, { color: theme.colors.textSecondary }]}>
          {partnerAnswered ? `${partnerName} answered today` : `Waiting for ${partnerName}`}
        </Text>
        <TouchableOpacity onPress={onAnswer}>
          <LinearGradient
            colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.answerBtn}
          >
            <Text style={styles.answerBtnText}>Answer together</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 22 },
  questionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  questionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sparkleBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F2EAFF', alignItems: 'center', justifyContent: 'center' },
  questionCardTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  todayTag: { ...Typography.caption, fontSize: 12 },
  questionText: { ...Typography.body, fontSize: 16, marginTop: 14, lineHeight: 23 },
  questionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  answeredMeta: { ...Typography.caption, fontSize: 12 },
  answerBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radii.pill },
  answerBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
