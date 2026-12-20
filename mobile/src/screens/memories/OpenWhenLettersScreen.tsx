import { ArrowLeft, ChevronRight, CloudRain, Heart, Lock, MailOpen, PenLine, Sparkles, Sun } from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const OpenWhenLettersScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const partnerName = useSelector((s: RootState) => s.couple.partner?.displayName) || 'Liam';

  const letters = [
    {
      id: '1',
      title: 'Open when you miss me',
      status: `From ${partnerName} • Ready to open`,
      icon: Heart,
      bg: '#FCEAF2',
      color: '#E65D8E',
      highlight: true,
      right: 'chevron',
    },
    {
      id: '2',
      title: "Open when you're sad",
      status: `From ${partnerName} • Sealed`,
      icon: CloudRain,
      bg: '#F2EAFF',
      color: '#7B3FE4',
      highlight: false,
      right: 'lock',
    },
    {
      id: '3',
      title: "Open when you're happy",
      status: `From ${partnerName} • Opened Nov 18`,
      icon: Sun,
      bg: '#F2EAFF',
      color: '#7B3FE4',
      highlight: false,
      right: 'mail',
    },
    {
      id: '4',
      title: 'Open when you need motivation',
      status: `From ${partnerName} • Ready to open`,
      icon: Sparkles,
      bg: '#FCEAF2',
      color: '#E65D8E',
      highlight: false,
      right: 'chevron',
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.iconBtn, Shadows.card]} onPress={() => navigation.goBack()}>
            <ArrowLeft size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Open When Letters</Text>
          <TouchableOpacity
            style={[styles.composeBtn, Shadows.card]}
            onPress={() => Alert.alert('Write Letter', 'Compose a new Open When letter for your partner!')}
          >
            <PenLine size={16} color="#7B3FE4" />
          </TouchableOpacity>
        </View>

        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Sealed envelopes from {partnerName}, waiting for the right moment.
        </Text>

        <View style={styles.list}>
          {letters.map((item) => {
            const Icon = item.icon;
            const content = (
              <>
                <View style={[styles.badge, { backgroundColor: item.bg }]}>
                  <Icon size={20} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{item.title}</Text>
                  <Text style={[styles.cardSub, { color: theme.colors.textSecondary }]}>{item.status}</Text>
                </View>
                {item.right === 'lock' ? (
                  <Lock size={17} color={theme.colors.textSecondary} />
                ) : item.right === 'mail' ? (
                  <MailOpen size={17} color="#7B3FE4" />
                ) : (
                  <ChevronRight size={18} color={theme.colors.textSecondary} />
                )}
              </>
            );

            if (item.highlight) {
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => Alert.alert(item.title, `A heartfelt note from ${partnerName} awaits.`)}
                >
                  <LinearGradient colors={['#FDF0F7', '#FFFFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.card, Shadows.card]}>
                    {content}
                  </LinearGradient>
                </TouchableOpacity>
              );
            }

            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.card, { backgroundColor: '#FFFFFF' }, Shadows.card]}
                onPress={() => Alert.alert(item.title, `Status: ${item.status}`)}
              >
                {content}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  composeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F2EAFF', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  subtitle: { ...Typography.body, fontSize: 13, lineHeight: 19 },
  list: { gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: Radii.xl, gap: 14 },
  badge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { ...Typography.h3, fontSize: 15, fontWeight: '700' },
  cardSub: { ...Typography.caption, fontSize: 12, marginTop: 2 },
});
