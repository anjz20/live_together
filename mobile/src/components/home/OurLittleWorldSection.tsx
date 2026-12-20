import { Camera, CheckCircle2 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

interface Props {
  recentMemoryTitle: string;
  bucketDone: number;
  bucketTotal: number;
  nextBucketTitle: string;
  onNavigate: (screen: string) => void;
}

export const OurLittleWorldSection: React.FC<Props> = ({
  recentMemoryTitle,
  bucketDone,
  bucketTotal,
  nextBucketTitle,
  onNavigate,
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.wrapper}>
      <View style={styles.worldHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Our little world</Text>
        <TouchableOpacity onPress={() => onNavigate('Memories')}>
          <Text style={styles.viewAll}>View all</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.worldGrid}>
        <TouchableOpacity style={[styles.worldCard, Shadows.card]} onPress={() => onNavigate('Memories')}>
          <LinearGradient colors={['#FBE8F0', '#EADCF8']} style={styles.memoryPreview}>
            <Camera size={24} color="#7B3FE4" />
          </LinearGradient>
          <Text style={[styles.worldTitle, { color: theme.colors.text }]} numberOfLines={1}>
            {recentMemoryTitle}
          </Text>
          <Text style={[styles.worldSub, { color: theme.colors.textSecondary }]}>Recent memory</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.worldCard, Shadows.card]} onPress={() => onNavigate('BucketList')}>
          <View style={styles.bucketTop}>
            <View style={[styles.bucketIcon, { backgroundColor: '#FCEAF2' }]}>
              <CheckCircle2 size={18} color="#E65D8E" />
            </View>
            <Text style={styles.bucketCount}>
              {bucketDone} / {bucketTotal}
            </Text>
          </View>
          <Text style={[styles.worldTitle, { color: theme.colors.text, marginTop: 22 }]}>Bucket list</Text>
          <Text style={[styles.worldSub, { color: theme.colors.textSecondary }]} numberOfLines={2}>
            {nextBucketTitle}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: 14 },
  worldHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  sectionTitle: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  viewAll: { color: '#7B3FE4', fontWeight: '600', fontSize: 13 },
  worldGrid: { flexDirection: 'row', gap: 14 },
  worldCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: Radii.lg, padding: 14 },
  memoryPreview: { height: 80, borderRadius: Radii.md, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  bucketTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bucketIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  bucketCount: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
  worldTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  worldSub: { ...Typography.caption, fontSize: 12, marginTop: 3 },
});
