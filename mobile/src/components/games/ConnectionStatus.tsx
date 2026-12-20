import { Wifi, WifiOff } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radii } from '../../theme/tokens';

interface Props {
  connected: boolean;
}

export const ConnectionStatus: React.FC<Props> = ({ connected }) => (
  <View style={[styles.pill, { backgroundColor: connected ? '#DCFCE7' : '#FEE2E2' }]}>
    {connected ? <Wifi size={12} color="#16A34A" /> : <WifiOff size={12} color="#DC2626" />}
    <Text style={[styles.text, { color: connected ? '#16A34A' : '#DC2626' }]}>
      {connected ? 'Live' : 'Reconnecting'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radii.pill },
  text: { fontSize: 11, fontWeight: '700' },
});
