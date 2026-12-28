import React from 'react';
import { Text, View } from 'react-native';
import { Person } from '../../hooks/useCouple';
import { createStyles } from '../../theme/createStyles';
import { Typography } from '../../theme/tokens';
import { Avatar } from '../ui/Avatar';
import { Card } from '../ui/Card';
import { GradientButton } from '../ui/GradientButton';

interface Props {
  question: string;
  me: Person;
  partner: Person;
  iAnswered: boolean;
  partnerAnswered: boolean;
  onOpen: () => void;
}

export const DailyQuestionCard: React.FC<Props> = ({ question, me, partner, iAnswered, partnerAnswered, onOpen }) => {
  const styles = useStyles();
  const status = iAnswered
    ? partnerAnswered
      ? 'You both answered'
      : `${partner.name} hasn't answered yet`
    : partnerAnswered
      ? `${partner.name} already answered`
      : 'Nobody has answered yet';
  return (
    <Card>
      <Text style={styles.eyebrow}>Today's question</Text>
      <Text style={styles.question}>{question}</Text>
      <View style={styles.footer}>
        <View style={styles.faces}>
          <View style={!iAnswered && styles.pending}>
            <Avatar name={me.name} uri={me.avatarUrl} size={28} tone="violet" />
          </View>
          <View style={[styles.overlap, !partnerAnswered && styles.pending]}>
            <Avatar name={partner.name} uri={partner.avatarUrl} size={28} />
          </View>
        </View>
        <Text style={styles.status} numberOfLines={2}>
          {status}
        </Text>
        <GradientButton title={iAnswered && partnerAnswered ? 'Read both' : iAnswered ? 'Your answer' : 'Answer'} size="sm" variant={iAnswered ? 'soft' : 'primary'} onPress={onOpen} />
      </View>
    </Card>
  );
};

const useStyles = createStyles((theme) => ({
  eyebrow: { ...Typography.label, color: theme.colors.violetInk },
  question: { ...Typography.display, fontSize: 22, lineHeight: 30, color: theme.colors.text, marginTop: 6 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  faces: { flexDirection: 'row' },
  overlap: { marginLeft: -8 },
  pending: { opacity: 0.35 },
  status: { ...Typography.caption, flex: 1, color: theme.colors.textSecondary },
}));
