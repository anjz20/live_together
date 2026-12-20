import { Camera, Plus } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../services/api';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

const TABS = ['Grid', 'Timeline', 'Albums'] as const;

export const MemoriesScreen: React.FC = () => {
  const { theme } = useTheme();
  const [memories, setMemories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Grid');

  useEffect(() => {
    api
      .get('/memories')
      .then((res) => setMemories(res.data.data || []))
      .catch(() => {});
  }, []);

  const featured = memories[0] || {
    title: 'First spring in Kyoto',
    description: 'Walking under the cherry blossoms with warm matcha in hand.',
    date: 'Apr 14, 2026',
  };

  const secondary =
    memories.length > 1
      ? memories.slice(1)
      : [
          { _id: '1', title: 'Balcony mornings', date: 'Nov 02, 2026' },
          { _id: '2', title: 'Sunset shoreline', date: 'Sep 19, 2026' },
        ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.colors.text }]}>Memories</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Our private digital scrapbook
            </Text>
          </View>
          <TouchableOpacity onPress={() => Alert.alert('Add Memory', 'Photo & memory uploader coming soon!')}>
            <LinearGradient
              colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.addBtn}
            >
              <Plus size={15} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Segmented Tabs */}
        <View style={styles.segmented}>
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.segmentBtn, active && styles.segmentActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.segmentText, { color: active ? theme.colors.text : theme.colors.textSecondary }]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Featured Memory */}
        <View style={[styles.featuredCard, Shadows.card]}>
          <LinearGradient colors={['#FBE8F0', '#EADCF8']} style={styles.featuredPhoto}>
            <Camera size={32} color="#7B3FE4" />
          </LinearGradient>
          <View style={styles.featuredBody}>
            <View style={styles.featuredMeta}>
              <Text style={styles.specialTag}>Special moment</Text>
              <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
                {featured.date || 'Apr 14, 2026'}
              </Text>
            </View>
            <Text style={[styles.featuredTitle, { color: theme.colors.text }]}>{featured.title}</Text>
            {featured.description ? (
              <Text style={[styles.featuredDesc, { color: theme.colors.textSecondary }]}>{featured.description}</Text>
            ) : null}
          </View>
        </View>

        {/* 2-Column Grid */}
        <View style={styles.grid}>
          {secondary.map((item, idx) => (
            <View key={item._id || String(idx)} style={[styles.gridCard, Shadows.card]}>
              <LinearGradient
                colors={idx % 2 === 0 ? ['#FCEAF2', '#F4E8FF'] : ['#F2EAFF', '#FCEAF2']}
                style={styles.gridPhoto}
              >
                <Camera size={24} color="#7B3FE4" />
              </LinearGradient>
              <Text style={[styles.gridTitle, { color: theme.colors.text }]}>{item.title}</Text>
              <Text style={[styles.gridDate, { color: theme.colors.textSecondary }]}>
                {item.date || 'Nov 02, 2026'}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: 110, gap: Spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...Typography.h1, fontSize: 26, fontWeight: '800' },
  subtitle: { ...Typography.body, fontSize: 13, marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Radii.pill,
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#F3ECFA',
    borderRadius: Radii.pill,
    padding: 4,
  },
  segmentBtn: { flex: 1, paddingVertical: 8, borderRadius: Radii.pill, alignItems: 'center' },
  segmentActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#38263D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  segmentText: { fontSize: 13, fontWeight: '600' },
  featuredCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, overflow: 'hidden' },
  featuredPhoto: { height: 175, alignItems: 'center', justifyContent: 'center' },
  featuredBody: { padding: Spacing.md, gap: 6 },
  featuredMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  specialTag: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
  dateText: { fontSize: 12 },
  featuredTitle: { ...Typography.h3, fontSize: 18, fontWeight: '700' },
  featuredDesc: { ...Typography.body, fontSize: 13, lineHeight: 19 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  gridCard: { width: '48%', backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 10, gap: 6 },
  gridPhoto: { height: 110, borderRadius: Radii.lg, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  gridTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  gridDate: { ...Typography.caption, fontSize: 12 },
});
