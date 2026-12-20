import { ArrowLeft, Camera, Check, Plane, Plus, Utensils } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const BucketListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const [items, setItems] = useState([
    { id: '1', title: 'Watch northern lights in Tromsø', meta: 'Winter 2027 • Travel', done: false, icon: 'plane' },
    { id: '2', title: 'Cook homemade ramen together', meta: 'Next visit • Date night', done: false, icon: 'utensils' },
  ]);

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={[styles.iconBtn, Shadows.card]} onPress={() => navigation.goBack()}>
            <ArrowLeft size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Shared Bucket List</Text>
          <TouchableOpacity onPress={() => Alert.alert('Add Dream', 'Add a new shared goal!')}>
            <LinearGradient
              colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addCircle}
            >
              <Plus size={18} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Progress Card */}
        <LinearGradient colors={['#FDF2F8', '#F2EAFF']} style={[styles.progressCard, Shadows.card]}>
          <View style={styles.progressTop}>
            <Text style={[styles.progressTitle, { color: theme.colors.text }]}>Our dreams</Text>
            <Text style={styles.progressCount}>3 of 12 done</Text>
          </View>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.progressFill}
            />
          </View>
        </LinearGradient>

        {/* Up Next */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Up next</Text>
        <View style={styles.list}>
          {items.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.itemCard, Shadows.card]}
              onPress={() => toggleItem(item.id)}
            >
              <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
                {item.done && <Check size={13} color="#FFFFFF" />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemTitle, { color: theme.colors.text }]}>{item.title}</Text>
                <Text style={[styles.itemMeta, { color: theme.colors.textSecondary }]}>{item.meta}</Text>
              </View>
              {item.icon === 'plane' ? (
                <Plane size={18} color={theme.colors.textSecondary} />
              ) : (
                <Utensils size={18} color={theme.colors.textSecondary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Completed */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Completed</Text>
        <View style={[styles.completedCard, Shadows.card]}>
          <LinearGradient colors={['#FBE8F0', '#EADCF8']} style={styles.completedPhoto}>
            <Camera size={28} color="#7B3FE4" />
          </LinearGradient>
          <View style={styles.completedBody}>
            <View style={styles.checkboxDone}>
              <Check size={13} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: theme.colors.text }]}>See Kyoto cherry blossoms</Text>
              <Text style={[styles.itemMeta, { color: theme.colors.textSecondary }]}>Completed Apr 14, 2026</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  addCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  progressCard: { borderRadius: Radii.xl, padding: Spacing.lg, gap: 12 },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  progressCount: { color: '#7B3FE4', fontWeight: '700', fontSize: 13 },
  progressTrack: { height: 7, backgroundColor: '#FFFFFF', borderRadius: 4, overflow: 'hidden' },
  progressFill: { width: '25%', height: '100%', borderRadius: 4 },
  sectionTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700', marginTop: 4 },
  list: { gap: 10 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.xl,
    padding: 16,
    gap: 12,
  },
  checkbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#B589E8', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#7B3FE4', alignItems: 'center', justifyContent: 'center' },
  itemTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  itemMeta: { ...Typography.caption, fontSize: 12, marginTop: 2 },
  completedCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, overflow: 'hidden' },
  completedPhoto: { height: 140, alignItems: 'center', justifyContent: 'center' },
  completedBody: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
});
