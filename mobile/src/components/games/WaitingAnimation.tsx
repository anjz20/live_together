import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCouple } from '../../hooks/useCouple';
import { HeartThread } from '../live/HeartThread';
import { PlayerAvatar } from './PlayerAvatar';

/** The two of you with the thread still reaching across. */
export const WaitingAnimation: React.FC<{ searching: boolean }> = ({ searching }) => {
  const { me, partner } = useCouple();
  const [width, setWidth] = useState(0);
  return (
    <View style={styles.row}>
      <PlayerAvatar name={me.name} uri={me.avatarUrl} size={52} tone="violet" />
      <View style={styles.thread} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && <HeartThread width={width} state={searching ? 'searching' : 'loose'} />}
      </View>
      <PlayerAvatar name={partner.name} uri={partner.avatarUrl} size={52} connection={partner.connection} active={searching} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', paddingHorizontal: 12 },
  thread: { flex: 1 },
});
