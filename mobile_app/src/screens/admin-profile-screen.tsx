import { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { api, ApiUser } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { VerifiedBadgeInline } from '@/components/verified-badge';
import { Card } from '@/components/ui/card';
import { SafeBackButton } from '@/components/ui/safe-back-button';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Spacing } from '@/constants/rush-theme';

export function AdminProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useRushTheme();
  const [admin, setAdmin] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (id) {
          const user = await api.user(id);
          setAdmin(user);
        } else {
          const officials = await api.officialAdmins();
          setAdmin(officials[0] ?? null);
        }
      } catch {
        const officials = await api.officialAdmins().catch(() => []);
        setAdmin(officials[0] ?? null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleFollow = async () => {
    if (!admin || busy) return;
    setBusy(true);
    try {
      await api.follow(admin.id);
      setFollowing(true);
      setAdmin({ ...admin, followerCount: (admin.followerCount ?? 0) + 1 });
      toast.success(`Following ${admin.gamertag}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not follow');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.spark} />
      </View>
    );
  }

  if (!admin) {
    return (
      <View style={{ flex: 1, padding: Spacing.s5, backgroundColor: colors.bg }}>
        <SafeBackButton light={false} />
        <Text style={{ color: colors.text3, marginTop: Spacing.s5 }}>Official account not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={['#FF6B2C', '#FFD700']} style={styles.header}>
        <SafeBackButton />
        <Text style={{ fontSize: 48, marginTop: Spacing.s2 }}>👑</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Spacing.s3 }}>
          <Text style={styles.name}>{admin.gamertag}</Text>
          {(admin.isVerified || admin.isOfficial) && <VerifiedBadgeInline />}
        </View>
        <Text style={styles.title}>{admin.isOfficial ? 'Official Account' : admin.role}</Text>
      </LinearGradient>

      <Card style={{ margin: Spacing.s5 }}>
        <Text style={{ color: colors.text2, lineHeight: 22 }}>
          {admin.bio || 'Official Rush Zone account.'}
        </Text>
      </Card>

      <View style={styles.stats}>
        {[
          { label: 'Followers', value: admin.followerCount ?? 0 },
          { label: 'Level', value: admin.level },
          { label: 'Reputation', value: admin.reputation },
          { label: 'Following', value: admin.followingCount ?? 0 },
        ].map((s) => (
          <Card key={s.label} style={styles.stat}>
            <Text style={{ color: colors.spark, fontWeight: '900' }}>{s.value}</Text>
            <Text style={{ color: colors.text3, fontSize: FontSize.xs }}>{s.label}</Text>
          </Card>
        ))}
      </View>

      <Pressable
        onPress={handleFollow}
        disabled={busy || following}
        style={[styles.follow, { backgroundColor: following ? colors.bgInset : colors.spark, opacity: busy ? 0.7 : 1 }]}
      >
        <Text style={{ color: following ? colors.text2 : '#FFF', fontWeight: '800' }}>
          {busy ? 'Following…' : following ? 'Following ✓' : 'Follow Official Account'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.s5, paddingBottom: Spacing.s5, alignItems: 'center' },
  name: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '900' },
  title: { color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.s5, gap: Spacing.s2 },
  stat: { width: '47%', alignItems: 'center' },
  follow: { margin: Spacing.s5, padding: Spacing.s4, borderRadius: 12, alignItems: 'center' },
});
