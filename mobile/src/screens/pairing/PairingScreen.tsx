import { ArrowLeft, Check, Copy, RefreshCw, Share2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { GradientButton } from '../../components/ui/GradientButton';
import { PartnerAvatar } from '../../components/ui/PartnerAvatar';
import { TogetherLogo } from '../../components/ui/TogetherLogo';
import { api } from '../../services/api';
import { RootState } from '../../store';
import { clearAuth, setAuthUser } from '../../store/authSlice';
import { setCoupleData } from '../../store/coupleSlice';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const PairingScreen: React.FC = () => {
  const { theme } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const [partnerCode, setPartnerCode] = useState('');
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRequests = async () => {
    try {
      const res = await api.get('/couples/pair/requests');
      setRequests(res.data.data || []);
    } catch {}
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const shareCode = async () => {
    await Share.share({
      message: `Join me on Together! Use my invitation code: ${user?.inviteCode || 'TGR-8492'}`,
    });
  };

  const sendRequest = async () => {
    if (!partnerCode.trim()) return;
    setLoading(true);
    try {
      await api.post('/couples/pair/request', { inviteCode: partnerCode.trim() });
      Alert.alert('Request Sent ❤️', 'Waiting for your partner to accept.');
      setPartnerCode('');
      loadRequests();
    } catch (err: any) {
      Alert.alert('Pairing Error', err?.response?.data?.message || 'Could not send request');
    } finally {
      setLoading(false);
    }
  };

  const respond = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      const res = await api.post(`/couples/pair/requests/${requestId}/respond`, { action });
      if (action === 'accept' && res.data.data?.couple) {
        const coupleRes = await api.get('/couples/me');
        const c = coupleRes.data.data;
        const partner = c.members.find((m: any) => m._id !== user?.id);
        dispatch(
          setCoupleData({
            id: c._id,
            relationshipStartDate: c.relationshipStartDate,
            anniversaryDate: c.anniversaryDate,
            partner,
          }),
        );
        if (user) dispatch(setAuthUser({ ...user, coupleId: c._id }));
      } else {
        loadRequests();
      }
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Action failed');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backBtn, Shadows.card]}
            onPress={() => dispatch(clearAuth())}
          >
            <ArrowLeft size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Connect with partner</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Hero Card */}
        <LinearGradient colors={['#FCEAF4', '#EAD9FF']} style={[styles.heroCard, Shadows.card]}>
          <LinearGradient colors={['#FAF6F0', '#F5EEF8']} style={styles.heroInner}>
            <TogetherLogo size={88} />
          </LinearGradient>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>Link your two hearts</Text>
          <Text style={[styles.heroSub, { color: theme.colors.textSecondary }]}>
            Share your private invitation code or enter your partner's code to unlock your shared universe.
          </Text>
        </LinearGradient>

        {/* Your Invitation Code */}
        <View style={[styles.card, Shadows.card]}>
          <View style={styles.codeHeader}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Your invitation code</Text>
            <TouchableOpacity style={styles.newCodeBtn} onPress={loadRequests}>
              <RefreshCw size={13} color="#7B3FE4" />
              <Text style={styles.newCodeText}>New code</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.codeBox}>
            <Text style={[styles.code, { color: theme.colors.text }]}>{user?.inviteCode || 'TGR-8492'}</Text>
            <View style={styles.codeActions}>
              <TouchableOpacity style={styles.copyBtn} onPress={shareCode}>
                <Copy size={14} color={theme.colors.text} />
                <Text style={[styles.copyText, { color: theme.colors.text }]}>Copy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareCircle} onPress={shareCode}>
                <Share2 size={15} color="#7B3FE4" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Enter Partner's Code */}
        <View style={[styles.card, Shadows.card]}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Enter partner's code</Text>
          <TextInput
            placeholder="E.G., TGR-3107"
            placeholderTextColor={theme.colors.textSecondary}
            value={partnerCode}
            onChangeText={setPartnerCode}
            autoCapitalize="characters"
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
          />
          <GradientButton title="Connect hearts" onPress={sendRequest} loading={loading} />
        </View>

        {/* Pending Requests */}
        {requests.map((req) => (
          <View key={req._id} style={[styles.pendingCard, Shadows.card]}>
            <PartnerAvatar name={req.senderId?.displayName || 'Partner'} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.pendingTitle, { color: theme.colors.text }]}>
                {req.senderId?.displayName || 'Partner'} invited you
              </Text>
              <Text style={[styles.pendingSub, { color: theme.colors.textSecondary }]}>Pending request</Text>
            </View>
            {req.receiverId?._id === user?.id && (
              <View style={styles.actions}>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => respond(req._id, 'reject')}>
                  <X size={16} color={theme.colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => respond(req._id, 'accept')}>
                  <Check size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  heroCard: { borderRadius: Radii.xl, padding: Spacing.md, alignItems: 'center' },
  heroInner: {
    width: '100%',
    height: 150,
    borderRadius: Radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroTitle: { ...Typography.h2, fontSize: 21, fontWeight: '700' },
  heroSub: { ...Typography.caption, textAlign: 'center', marginTop: 6, lineHeight: 19, paddingHorizontal: 8 },
  card: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.md, gap: 12 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...Typography.caption, fontWeight: '600', fontSize: 13 },
  newCodeBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  newCodeText: { color: '#7B3FE4', fontWeight: '600', fontSize: 13 },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5ECFF',
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  code: { fontSize: 18, fontWeight: '800', letterSpacing: 2 },
  codeActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
  },
  copyText: { fontSize: 12, fontWeight: '600' },
  shareCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EAD9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    letterSpacing: 1,
  },
  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FDF2F8',
    borderRadius: Radii.xl,
    padding: 14,
  },
  pendingTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  pendingSub: { ...Typography.caption, fontSize: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  rejectBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7B3FE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
