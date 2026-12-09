import { Heart, Share2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { GradientButton } from '../../components/ui/GradientButton';
import { api } from '../../services/api';
import { RootState } from '../../store';
import { setAuthUser } from '../../store/authSlice';
import { setCoupleData } from '../../store/coupleSlice';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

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
      message: `Join me on Together! Use my invitation code: ${user?.inviteCode}`,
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
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Heart color={theme.colors.primary} size={40} fill={theme.colors.primary} />
        <Text style={[styles.title, { color: theme.colors.text }]}>Connect With Your Partner</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Share your code or enter theirs to unlock your private space
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>YOUR INVITATION CODE</Text>
        <View style={styles.codeRow}>
          <Text style={[styles.code, { color: theme.colors.primary }]}>{user?.inviteCode}</Text>
          <TouchableOpacity onPress={shareCode} style={styles.shareBtn}>
            <Share2 color={theme.colors.primary} size={20} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>ENTER PARTNER CODE</Text>
        <TextInput
          placeholder="e.g. TG-A1B2C3"
          placeholderTextColor={theme.colors.textSecondary}
          value={partnerCode}
          onChangeText={setPartnerCode}
          autoCapitalize="characters"
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
        />
        <GradientButton title="Send Pairing Request" onPress={sendRequest} loading={loading} />
      </View>

      {requests.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>PENDING REQUESTS</Text>
          {requests.map((req) => (
            <View key={req._id} style={styles.reqRow}>
              <Text style={{ color: theme.colors.text, fontWeight: '600', flex: 1 }}>
                {req.senderId?.displayName} (@{req.senderId?.username})
              </Text>
              {req.receiverId?._id === user?.id ? (
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => respond(req._id, 'accept')} style={[styles.pill, { backgroundColor: theme.colors.primary }]}>
                    <Text style={{ color: '#fff', fontWeight: '700' }}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => respond(req._id, 'reject')} style={[styles.pill, { backgroundColor: theme.colors.border }]}>
                    <Text style={{ color: theme.colors.text }}>Decline</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={{ color: theme.colors.textSecondary }}>Sent</Text>
              )}
            </View>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, gap: Spacing.md },
  header: { alignItems: 'center', marginVertical: Spacing.md },
  title: { ...Typography.h2, marginTop: Spacing.sm, textAlign: 'center' },
  subtitle: { ...Typography.body, textAlign: 'center', marginTop: 4 },
  card: { borderRadius: Radii.lg, padding: Spacing.md, borderWidth: 1, gap: Spacing.sm },
  label: { ...Typography.caption, letterSpacing: 1 },
  codeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { fontSize: 24, fontWeight: '800', letterSpacing: 2 },
  shareBtn: { padding: 8 },
  input: { borderWidth: 1, borderRadius: Radii.md, padding: 12, fontSize: 16 },
  reqRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radii.pill },
});
