import { Camera, Plus } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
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
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const loadMemories = () => {
    api
      .get('/memories')
      .then((res) => setMemories(res.data.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadMemories();
  }, []);

  const pickImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    const uri = result.assets?.[0]?.uri;
    if (uri) setImageUrl(uri);
  };

  const handleAddMemory = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a title for your memory.');
      return;
    }
    try {
      const res = await api.post('/memories', {
        title: title.trim(),
        description: description.trim(),
        mediaUrl: imageUrl.trim() || undefined,
      });
      if (res.data.data) {
        setMemories((prev) => [res.data.data, ...prev]);
      } else {
        loadMemories();
      }
      setTitle('');
      setDescription('');
      setImageUrl('');
      setModalVisible(false);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not save memory');
    }
  };

  const featured = memories[0] || null;
  const secondary = memories.slice(1);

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
          <TouchableOpacity onPress={() => setModalVisible(true)}>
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

        {/* Empty State */}
        {!featured && (
          <View style={[styles.emptyCard, Shadows.card]}>
            <Camera size={32} color="#7B3FE4" />
            <Text style={[styles.featuredTitle, { color: theme.colors.text }]}>No memories yet</Text>
            <Text style={[styles.featuredDesc, { color: theme.colors.textSecondary, textAlign: 'center' }]}>
              Tap + Add above to save your first moment together.
            </Text>
          </View>
        )}

        {/* Featured Memory */}
        {featured && (
          <View style={[styles.featuredCard, Shadows.card]}>
            {featured.mediaUrl ? (
              <Image source={{ uri: featured.mediaUrl }} style={styles.featuredPhoto} resizeMode="cover" />
            ) : (
              <LinearGradient colors={['#FBE8F0', '#EADCF8']} style={styles.featuredPhoto}>
                <Camera size={32} color="#7B3FE4" />
              </LinearGradient>
            )}
            <View style={styles.featuredBody}>
              <View style={styles.featuredMeta}>
                <Text style={styles.specialTag}>Special moment</Text>
                <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
                  {featured.createdAt ? new Date(featured.createdAt).toLocaleDateString() : ''}
                </Text>
              </View>
              <Text style={[styles.featuredTitle, { color: theme.colors.text }]}>{featured.title}</Text>
              {featured.description ? (
                <Text style={[styles.featuredDesc, { color: theme.colors.textSecondary }]}>{featured.description}</Text>
              ) : null}
            </View>
          </View>
        )}

        {/* 2-Column Grid */}
        <View style={styles.grid}>
          {secondary.map((item, idx) => (
            <View key={item._id || String(idx)} style={[styles.gridCard, Shadows.card]}>
              {item.mediaUrl ? (
                <Image source={{ uri: item.mediaUrl }} style={styles.gridPhoto} resizeMode="cover" />
              ) : (
                <LinearGradient
                  colors={idx % 2 === 0 ? ['#FCEAF2', '#F4E8FF'] : ['#F2EAFF', '#FCEAF2']}
                  style={styles.gridPhoto}
                >
                  <Camera size={24} color="#7B3FE4" />
                </LinearGradient>
              )}
              <Text style={[styles.gridTitle, { color: theme.colors.text }]}>{item.title}</Text>
              <Text style={[styles.gridDate, { color: theme.colors.textSecondary }]}>
                {item.date || 'Nov 02, 2026'}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.soft]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Add Memory</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title (e.g. First spring in Kyoto)"
              placeholderTextColor={theme.colors.textSecondary}
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
            />
            <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
              <Camera size={18} color="#7B3FE4" />
              <Text style={{ color: '#7B3FE4', fontWeight: '700' }}>
                {imageUrl ? 'Photo selected ✓ (Tap to change)' : 'Choose Photo from Gallery'}
              </Text>
            </TouchableOpacity>
            {imageUrl ? <Image source={{ uri: imageUrl }} style={styles.previewImg} resizeMode="cover" /> : null}
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Write a short note..."
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, minHeight: 70 }]}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={{ color: theme.colors.textSecondary, fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddMemory}>
                <LinearGradient colors={[BrandColors.deepPurple, BrandColors.primaryRose]} style={styles.saveBtn}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Save Memory</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 32, alignItems: 'center', gap: 8 },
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
  modalOverlay: { flex: 1, backgroundColor: 'rgba(45,25,53,0.45)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: 20, gap: 12 },
  modalTitle: { ...Typography.h3, fontSize: 18, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: Radii.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginTop: 4 },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  saveBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: Radii.pill },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F3E8FF',
    paddingVertical: 12,
    borderRadius: Radii.md,
  },
  previewImg: { width: '100%', height: 120, borderRadius: Radii.md },
});
