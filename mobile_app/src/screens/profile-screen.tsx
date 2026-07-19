import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { player } from '@/lib/data/mock';
import { useAuth } from '@/providers/auth-provider';
import { useRushTheme } from '@/providers/theme-provider';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';
import { Settings } from 'lucide-react-native';

export function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useRushTheme();
  const { user, playerGamertag } = useAuth();

  const gamertag = user?.gamertag ?? playerGamertag ?? player.gamertag;
  const uid = user?.uid ?? player.uid;
  const level = user?.level ?? player.level;
  const mmr = user?.mmr ?? player.mmr;
  const reputation = user?.reputation ?? player.reputation;
  const rankBg = player.rank.bg;
  const rankColors = getGradientColors(rankBg);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: Spacing.s8 }}>
      <LinearGradient colors={rankColors} style={[styles.cover, { paddingTop: insets.top }]}>
        <Pressable style={styles.settings} onPress={() => router.push('/edit-profile')}>
          <Settings size={22} color="#FFF" />
        </Pressable>
      </LinearGradient>

      <View style={styles.avatarSection}>
        <Avatar label={gamertag} gradientCss={rankBg} size="xl" />
        <Text style={[styles.name, { color: colors.text }]}>{gamertag}</Text>
        <Text style={{ color: colors.text3 }}>{uid} • Level {level}</Text>
        <View style={[styles.rankBadge, { backgroundColor: colors.sparkSoft }]}>
          <Text style={{ color: colors.spark, fontWeight: '700' }}>{player.rank.name} {player.rank.tier}</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        {[
          { label: 'MMR', value: String(mmr) },
          { label: 'FC Balance', value: String(user?.fcBalance ?? player.fc) },
          { label: 'Followers', value: String(user?.followerCount ?? 0) },
          { label: 'Following', value: String(user?.followingCount ?? 0) },
        ].map((s) => (
          <Card key={s.label} style={styles.statCard}>
            <Text style={[styles.statVal, { color: colors.spark }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.text3 }]}>{s.label}</Text>
          </Card>
        ))}
      </View>

      <Card premium style={{ margin: Spacing.s5 }}>
        <Text style={[styles.repTitle, { color: colors.text }]}>Reputation Score</Text>
        <Text style={{ color: colors.text3, fontSize: FontSize.sm }}>Fair play, communication & sportsmanship</Text>
        <Text style={[styles.repScore, { color: colors.spark }]}>{reputation}</Text>
        {user?.bio ? (
          <Text style={{ color: colors.text2, marginTop: Spacing.s3, fontSize: FontSize.sm }}>{user.bio}</Text>
        ) : null}
      </Card>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Match History</Text>
      {player.matchHistory.map((m) => (
        <Card key={m.id} style={{ marginHorizontal: Spacing.s5, marginBottom: Spacing.s2 }}>
          <Text style={{ color: colors.text, fontWeight: '800' }}>#{m.placement} • {m.mode}</Text>
          <Text style={{ color: colors.text3, fontSize: FontSize.sm }}>{m.map} • {m.kills} kills • {m.ago}</Text>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cover: { height: 140 },
  settings: { position: 'absolute', top: Spacing.s6, right: Spacing.s5, padding: Spacing.s2 },
  avatarSection: { alignItems: 'center', marginTop: -40, paddingHorizontal: Spacing.s5 },
  name: { fontSize: FontSize.xxl, fontWeight: '900', marginTop: Spacing.s3 },
  rankBadge: { marginTop: Spacing.s3, paddingHorizontal: Spacing.s3, paddingVertical: 6, borderRadius: Radius.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.s5, gap: Spacing.s2 },
  statCard: { width: '47%', alignItems: 'center', paddingVertical: Spacing.s3 },
  statVal: { fontSize: FontSize.lg, fontWeight: '800' },
  statLabel: { fontSize: FontSize.xs, marginTop: 4, textTransform: 'uppercase' },
  repTitle: { fontWeight: '800', fontSize: FontSize.lg },
  repScore: { fontSize: 32, fontWeight: '900', marginTop: Spacing.s3, textAlign: 'right' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', paddingHorizontal: Spacing.s5, marginBottom: Spacing.s3 },
});
