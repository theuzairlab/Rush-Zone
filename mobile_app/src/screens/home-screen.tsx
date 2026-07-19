import { useEffect, useState } from 'react';
import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Moon, Sun, Bell, MessageCircle } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { player } from '@/lib/data/mock';
import { useTournaments } from '@/hooks/use-tournaments';
import { usePosts } from '@/hooks/use-posts';
import { useNotifications } from '@/hooks/use-notifications';
import { useAuth } from '@/providers/auth-provider';
import { useBalance } from '@/providers/balance-provider';
import { api, ApiUser } from '@/lib/api/client';
import { PlayerCard } from '@/components/player-card';
import { QuickActions } from '@/components/quick-actions';
import { TournamentCard } from '@/components/tournament-card';
import { PostCard } from '@/components/post-card';
import { SectionHeader } from '@/components/ui/section-header';
import { Card } from '@/components/ui/card';
import { Screen, screenStyles } from '@/components/ui/screen';
import { VerifiedBadgeInline } from '@/components/verified-badge';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Spacing } from '@/constants/rush-theme';

export function HomeScreen() {
  const router = useRouter();
  const { colors, scheme, toggleTheme } = useRushTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [officials, setOfficials] = useState<ApiUser[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const { tournaments, refresh: refreshTournaments } = useTournaments();
  const { posts, refresh: refreshPosts } = usePosts();
  const { notifications, unreadCount, refresh: refreshNotifications } = useNotifications();
  const { user, playerGamertag, refreshUser } = useAuth();
  const { refreshBalance } = useBalance();
  const displayName = user?.gamertag ?? playerGamertag ?? player.gamertag;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
  const featured = tournaments.filter((t) => t.status === 'upcoming').slice(0, 4);
  const live = tournaments.filter((t) => t.status === 'live');

  useEffect(() => {
    api.officialAdmins().then(setOfficials).catch(() => setOfficials([]));
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refreshTournaments(),
      refreshPosts(),
      refreshNotifications(),
      refreshBalance(),
      refreshUser(),
      api.officialAdmins().then(setOfficials).catch(() => {}),
    ]);
    setRefreshing(false);
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      refreshNotifications();
    } catch {}
  };

  return (
    <>
      <Screen refreshing={refreshing} onRefresh={onRefresh}>
        <View style={screenStyles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.brand, { color: colors.spark }]}>RUSH ZONE</Text>
            <Text style={[styles.greeting, { color: colors.text }]}>
              {greeting},{'\n'}
              <Text style={{ fontWeight: '900' }}>{displayName}</Text>
            </Text>
          </View>
          <View style={screenStyles.headerActions}>
            <Pressable onPress={toggleTheme} style={screenStyles.iconBtn} hitSlop={8}>
              {scheme === 'dark' ? <Sun size={22} color={colors.text} /> : <Moon size={22} color={colors.text} />}
            </Pressable>
            <Pressable onPress={() => router.push('/support-chat')} style={screenStyles.iconBtn} hitSlop={8}>
              <MessageCircle size={22} color={colors.text} />
            </Pressable>
            <Pressable onPress={() => setShowNotifications(true)} style={screenStyles.iconBtn} hitSlop={8}>
              <View>
                <Bell size={22} color={colors.text} />
                {unreadCount > 0 && (
                  <View style={[styles.badge, { backgroundColor: colors.spark }]}>
                    <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                )}
              </View>
            </Pressable>
          </View>
        </View>

        <Animated.View entering={FadeInDown.delay(100)} style={{ paddingHorizontal: Spacing.s5 }}>
          <PlayerCard
            player={{
              ...player,
              gamertag: displayName,
              uid: user?.uid ?? player.uid,
              mmr: user?.mmr ?? player.mmr,
              rank: player.rank,
              stats: player.stats,
            }}
          />
        </Animated.View>

        {user.accountStatus && user.accountStatus !== 'active' && (
          <Card style={{ marginHorizontal: Spacing.s5, marginTop: Spacing.s3, borderColor: colors.spark }}>
            <Text style={{ color: colors.spark, fontWeight: '800' }}>
              Account status: {user.accountStatus.toUpperCase()}
            </Text>
            <Text style={{ color: colors.text2, marginTop: 4, fontSize: FontSize.sm }}>
              Check notifications for details from platform admins.
            </Text>
          </Card>
        )}

        <Animated.View entering={FadeInDown.delay(160)} style={styles.section}>
          <SectionHeader title="Quick Actions" />
          <QuickActions />
        </Animated.View>

        {officials.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200)} style={styles.sectionTight}>
            <Text style={[styles.adminTitle, { color: colors.text2 }]}>PLATFORM ADMINS</Text>
            {officials.map((admin) => (
              <Pressable key={admin.id} onPress={() => router.push(`/admin-profile/${admin.id}`)}>
                <Card premium style={styles.adminCard}>
                  <Text style={{ fontSize: 20 }}>👑</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.adminName, { color: colors.text }]}>{admin.gamertag}</Text>
                      <VerifiedBadgeInline />
                    </View>
                    <Text style={[styles.adminMeta, { color: colors.text3 }]}>
                      Official • {(admin.followerCount ?? 0).toLocaleString()} followers
                    </Text>
                  </View>
                </Card>
              </Pressable>
            ))}
          </Animated.View>
        )}

        <View style={styles.sectionTight}>
          <SectionHeader title="Featured Tournaments" actionLabel="See All" onAction={() => router.push('/(tabs)/compete')} />
          {featured.length === 0 ? (
            <Card style={{ marginHorizontal: Spacing.s5 }}>
              <Text style={{ color: colors.text3, textAlign: 'center' }}>No upcoming tournaments — pull to refresh</Text>
            </Card>
          ) : (
            <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
              {featured.map((t) => (
                <TournamentCard key={t.id} tournament={t} variant="featured" />
              ))}
            </Animated.ScrollView>
          )}
        </View>

        {live.length > 0 && (
          <View style={styles.sectionTight}>
            <SectionHeader title="Live Tournaments" badge={<Text style={{ color: '#FF4500', fontWeight: '800' }}> LIVE</Text>} />
            <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
              {live.map((t) => (
                <TournamentCard key={t.id} tournament={t} variant="featured" />
              ))}
            </Animated.ScrollView>
          </View>
        )}

        <View style={styles.sectionTight}>
          <SectionHeader title="Trending" actionLabel="See All" onAction={() => router.push('/(tabs)/community')} />
          {posts.slice(0, 3).map((p) => <PostCard key={p.id} post={p} onChanged={refreshPosts} />)}
          {posts.length === 0 && (
            <Card style={{ marginHorizontal: Spacing.s5 }}>
              <Text style={{ color: colors.text3, textAlign: 'center' }}>No posts yet — be the first!</Text>
            </Card>
          )}
        </View>
      </Screen>

      <Modal visible={showNotifications} transparent animationType="fade" onRequestClose={() => setShowNotifications(false)}>
        <Pressable style={[styles.modalOverlay, { backgroundColor: colors.bgOverlay }]} onPress={() => setShowNotifications(false)}>
          <Pressable style={[styles.modal, { backgroundColor: colors.bgCard }]} onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </Text>
            {notifications.length ? notifications.slice(0, 8).map((n) => (
              <Pressable
                key={n.id}
                onPress={() => handleMarkRead(n.id)}
                style={[styles.notifItem, { borderBottomColor: colors.border, opacity: n.isRead ? 0.6 : 1 }]}
              >
                <Text style={{ color: colors.text, fontWeight: n.isRead ? '600' : '800', fontSize: FontSize.sm }}>{n.title}</Text>
                <Text style={{ color: colors.text2, fontSize: FontSize.sm, marginTop: 2 }}>{n.message}</Text>
                {!n.isRead && <View style={[styles.unreadDot, { backgroundColor: colors.spark }]} />}
              </Pressable>
            )) : (
              <Text style={{ color: colors.text3, fontSize: FontSize.sm, textAlign: 'center', padding: Spacing.s4 }}>No notifications yet</Text>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  brand: { fontSize: FontSize.xs, fontWeight: '900', letterSpacing: 2, marginBottom: 4 },
  greeting: { fontSize: FontSize.xxl, fontWeight: '600', lineHeight: 30 },
  section: { marginTop: Spacing.s4 },
  sectionTight: { marginTop: Spacing.s4 },
  adminTitle: { textAlign: 'center', fontWeight: '800', fontSize: FontSize.sm, letterSpacing: 1, marginBottom: Spacing.s3, paddingHorizontal: Spacing.s5 },
  adminCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s3, marginHorizontal: Spacing.s5, marginBottom: Spacing.s2 },
  adminName: { fontWeight: '800', fontSize: FontSize.md },
  adminMeta: { fontSize: FontSize.xs, marginTop: 2 },
  hScroll: { paddingHorizontal: Spacing.s5, gap: Spacing.s3 },
  badge: { position: 'absolute', top: -4, right: -6, minWidth: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  modalOverlay: { flex: 1, justifyContent: 'center', padding: Spacing.s5 },
  modal: { maxWidth: 400, alignSelf: 'center', width: '100%', borderRadius: 16, padding: Spacing.s5, maxHeight: '70%' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: '800', marginBottom: Spacing.s4 },
  notifItem: { paddingVertical: Spacing.s3, borderBottomWidth: 1, position: 'relative' },
  unreadDot: { position: 'absolute', right: 0, top: Spacing.s3, width: 8, height: 8, borderRadius: 4 },
});
