import { Film, Music, Phone, Video } from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

export const TogetherHubScreen: React.FC = () => {
  const { theme } = useTheme();

  const items = [
    {
      title: 'Music Room',
      desc: 'Listen to playlists in real-time sync',
      icon: Music,
      onPress: () => Alert.alert('Music Room', 'Synced playback ready!'),
    },
    {
      title: 'Watch Room',
      desc: 'Movie night with live chat & reactions',
      icon: Film,
      onPress: () => Alert.alert('Watch Room', 'Private movie room ready!'),
    },
    {
      title: 'Audio Call',
      desc: 'Crystal-clear WebRTC voice call',
      icon: Phone,
      onPress: () => Alert.alert('Audio Call', 'Starting WebRTC audio call...'),
    },
    {
      title: 'Video Call',
      desc: 'Face-to-face moments across the miles',
      icon: Video,
      onPress: () => Alert.alert('Video Call', 'Starting WebRTC video call...'),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Together</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Spend quality time side by side
        </Text>

        <View style={styles.grid}>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.title}
                onPress={item.onPress}
                style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
              >
                <View style={[styles.iconBox, { backgroundColor: theme.colors.blush }]}>
                  <Icon color={theme.colors.deepPurple} size={28} />
                </View>
                <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{item.title}</Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>{item.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md },
  title: { ...Typography.h1 },
  subtitle: { ...Typography.body },
  grid: { gap: 14 },
  card: { padding: Spacing.lg, borderRadius: Radii.lg, borderWidth: 1, gap: 8 },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { ...Typography.h3, marginTop: 4 },
});
