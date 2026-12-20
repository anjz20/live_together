import { ArrowLeft, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { GradientButton } from '../../components/ui/GradientButton';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const DailyQuestionsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const partnerName = useSelector((s: RootState) => s.couple.partner?.displayName) || 'Liam';
  const [answer, setAnswer] = useState('');

  const handleSubmit = () => {
    if (!answer.trim()) {
      Alert.alert('Write your answer', `Share your answer first to reveal ${partnerName}'s!`);
      return;
    }
    Alert.alert('Revealed! ❤️', `${partnerName} answered: "Our late-night walk in Kyoto under the cherry blossoms."`);
    setAnswer('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.iconBtn, Shadows.card]} onPress={() => navigation.goBack()}>
            <ArrowLeft size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Daily Love Questions</Text>
          <View style={{ width: 38 }} />
        </View>

        <View style={[styles.questionCard, Shadows.card]}>
          <View style={styles.cardTop}>
            <View style={styles.todayPill}>
              <Sparkles size={12} color="#7B3FE4" />
              <Text style={styles.todayPillText}>Today's question</Text>
            </View>
            <Text style={[styles.dayText, { color: theme.colors.textSecondary }]}>Day 245</Text>
          </View>

          <Text style={[styles.questionTitle, { color: theme.colors.text }]}>
            What is your favourite memory of us?
          </Text>

          <TextInput
            multiline
            numberOfLines={4}
            value={answer}
            onChangeText={setAnswer}
            placeholder={`Write your answer to unlock ${partnerName}'s...`}
            placeholderTextColor={theme.colors.textSecondary}
            textAlignVertical="top"
            style={[styles.textArea, { color: theme.colors.text, borderColor: theme.colors.border }]}
          />

          <GradientButton title={`Submit & reveal ${partnerName}'s answer`} onPress={handleSubmit} />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Previous answers</Text>
        <View style={[styles.prevCard, Shadows.card]}>
          <Text style={[styles.prevDate, { color: theme.colors.textSecondary }]}>Yesterday</Text>
          <Text style={[styles.prevQuestion, { color: theme.colors.text }]}>
            Which song always reminds you of me?
          </Text>
          <Text style={[styles.prevAnswers, { color: theme.colors.textSecondary }]}>
            Maya: "Midnight Lavender" • {partnerName}: "Yellow"
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  questionCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.lg, gap: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  todayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F2EAFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  todayPillText: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
  dayText: { fontSize: 12, fontWeight: '500' },
  questionTitle: { ...Typography.h2, fontSize: 21, fontWeight: '700', lineHeight: 28 },
  textArea: {
    borderWidth: 1,
    borderRadius: Radii.lg,
    padding: 14,
    minHeight: 100,
    fontSize: 14,
    backgroundColor: '#FDFBFD',
  },
  sectionTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700', marginTop: 4 },
  prevCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.lg, gap: 6 },
  prevDate: { ...Typography.caption, fontSize: 12 },
  prevQuestion: { ...Typography.body, fontWeight: '700', fontSize: 15 },
  prevAnswers: { ...Typography.caption, fontSize: 13, marginTop: 2 },
});
