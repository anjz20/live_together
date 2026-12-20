import { Bell } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PartnerAvatar } from '../ui/PartnerAvatar';
import { useTheme } from '../../theme/ThemeProvider';
import { Shadows, Typography } from '../../theme/tokens';

interface Props {
  greeting: string;
  partnerName: string;
  partnerStatus: string;
  isOnline: boolean;
  userName: string;
  onOpenSettings: () => void;
}

export const HomeHeader: React.FC<Props> = ({
  greeting,
  partnerName,
  partnerStatus,
  isOnline,
  userName,
  onOpenSettings,
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.header}>
      <View style={styles.partnerRow}>
        <PartnerAvatar name={partnerName} isOnline={isOnline} />
        <View>
          <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>{greeting}</Text>
          <Text style={[styles.partnerName, { color: theme.colors.text }]}>
            {partnerName} is {partnerStatus}
          </Text>
        </View>
      </View>
      <View style={styles.headerIcons}>
        <TouchableOpacity style={[styles.iconBtn, Shadows.card]} onPress={() => {}}>
          <Bell color={theme.colors.text} size={20} />
          <View style={styles.bellDot} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenSettings}>
          <PartnerAvatar name={userName} size={40} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { ...Typography.caption, fontSize: 13 },
  partnerName: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#E65D8E',
  },
});
