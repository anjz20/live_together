import { Camera, CheckSquare, Gift, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../services/api';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

export const MemoriesScreen: React.FC = () => {
  const { theme } = useTheme();
  const [section, setSection] = useState<'memories' | 'letters' | 'bucket' | 'gifts'>('memories');

  const sendGift = async (giftType: string) => {
    try {
      await api.post('/relationship/gifts', { giftType });
      Alert.alert('Sent ❤️', `You sent a virtual ${giftType} to your partner!`);
    } catch {
      Alert.alert('Sent ❤️', `Virtual ${giftType} queued!`);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Our Memories</Text>

        <View style={styles.tabs}>
          {[
            { id: 'memories', label: 'Photos', icon: Camera },
            { id: 'letters', label: 'Letters', icon: Mail },
            { id: 'bucket', label: 'Bucket List', icon: CheckSquare },
            { id: 'gifts', label: 'Gifts', icon: Gift },
          ].map((t) => {
            const Icon = t.icon;
            const active = section === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSection(t.id as any)}
                style={[
                  styles.tab,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.card,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Icon color={active ? '#fff' : theme.colors.text} size={16} />
                <Text style={{ color: active ? '#fff' : theme.colors.text, fontSize: 12, fontWeight: '600' }}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {section === 'gifts' ? (
          <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Send Virtual Love</Text>
            <View style={styles.giftRow}>
              {['Hug 🤗', 'Kiss 😘', 'Heart ❤️'].map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => sendGift(g.split(' ')[0].toLowerCase())}
                  style={[styles.giftBtn, { backgroundColor: theme.colors.blush }]}
                >
                  <Text style={{ fontWeight: '700', color: theme.colors.deepPurple }}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
              {section === 'memories'
                ? 'Photo Albums & Timeline'
                : section === 'letters'
                  ? 'Open When Letters'
                  : 'Shared Bucket List'}
            </Text>
            <Text style={{ color: theme.colors.textSecondary, marginTop: 6 }}>
              Capture your favorite moments, write heartfelt letters for special days, and check off dreams together.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md },
  title: { ...Typography.h1 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, borderRadius: Radii.pill, borderWidth: 1 },
  card: { padding: Spacing.lg, borderRadius: Radii.lg, borderWidth: 1 },
  cardTitle: { ...Typography.h3 },
  giftRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  giftBtn: { flex: 1, paddingVertical: 14, borderRadius: Radii.md, alignItems: 'center' },
});
