import { ArrowRight } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { PressableScale } from '../ui/PressableScale';

interface Props {
  question: string;
  partnerName: string;
  iAnswered: boolean;
  partnerAnswered: boolean;
  onOpen: () => void;
}

/** Today's question, set like a line in a book. */
export const DailyQuestion: React.FC<Props> = ({ question, partnerName, iAnswered, partnerAnswered, onOpen }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const status = iAnswered
    ? partnerAnswered
      ? 'You have both answered.'
      : `${partnerName} has not answered yet.`
    : partnerAnswered
      ? `${partnerName} has answered. Write yours to read it.`
      : 'Neither of you has answered yet.';
  const action = !iAnswered ? 'Write your answer' : partnerAnswered ? 'Read both answers' : 'See your answer';
  return (
    <PressableScale onPress={onOpen} scaleTo={0.985} accessibilityLabel={`Today's question. ${question} ${status} ${action}`}>
      <Text style={styles.eyebrow}>Today's question</Text>
      <Text style={styles.question}>{question}</Text>
      <Text style={styles.status}>{status}</Text>
      <View style={styles.action}>
        <Text style={styles.actionText}>{action}</Text>
        <ArrowRight size={16} color={theme.colors.roseInk} strokeWidth={2} />
      </View>
    </PressableScale>
  );
};

const useStyles = createStyles((theme) => ({
  eyebrow: { ...Typography.label, fontWeight: '500', color: theme.colors.textSecondary },
  question: { ...Typography.display, fontSize: 26, lineHeight: 36, fontWeight: '400', color: theme.colors.text, marginTop: 8 },
  status: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 10 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  actionText: { ...Typography.label, fontSize: 14, color: theme.colors.roseInk },
}));
