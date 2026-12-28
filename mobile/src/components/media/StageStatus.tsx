import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useCouple } from '../../hooks/useCouple';
import { Typography } from '../../theme/tokens';
import { Avatar } from '../ui/Avatar';

interface Props {
  verb: 'watching' | 'listening';
  playing: boolean;
  inStep: boolean;
}

/** Says who is really at the other end of this player. */
export const StageStatus: React.FC<Props> = ({ verb, playing, inStep }) => {
  const { me, partner, connection, partnerLive } = useCouple();
  const partnerHere = partnerLive?.activity?.kind === verb;
  const both = partnerHere && playing;

  const text =
    connection !== 'connected'
      ? 'Reconnecting…'
      : both
        ? inStep
          ? `In step with ${partner.name}`
          : 'Catching up…'
        : partner.connection === 'online'
          ? playing
            ? `${partner.name} can join any time`
            : `Press play, and it starts for ${partner.name} too`
          : `${partner.name} will see this when they're back`;

  return (
    <View style={styles.row}>
      <View style={styles.pair}>
        <Avatar name={me.name} uri={me.avatarUrl} size={26} tone="violet" />
        <View style={[styles.overlap, !both && styles.away]}>
          <Avatar name={partner.name} uri={partner.avatarUrl} size={26} pulsing={both} />
        </View>
      </View>
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
      {both && inStep && <View style={styles.dot} />}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pair: { flexDirection: 'row' },
  overlap: { marginLeft: -8 },
  away: { opacity: 0.4 },
  text: { ...Typography.label, flex: 1, color: '#E8D7F2' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4ADE9C' },
});
