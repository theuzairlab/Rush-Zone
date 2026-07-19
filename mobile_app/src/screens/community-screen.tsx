import { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, Modal, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { usePosts } from '@/hooks/use-posts';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import { PostCard } from '@/components/post-card';
import { Screen } from '@/components/ui/screen';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing } from '@/constants/rush-theme';

const FILTERS = ['Trending', 'Latest', 'Challenges', 'Clips', 'Recruitment', 'Results'] as const;

const FILTER_KEYWORDS: Record<(typeof FILTERS)[number], string[]> = {
  Trending: [],
  Latest: [],
  Challenges: ['challenge', '1v1', 'duel', 'arena', 'bounty'],
  Clips: ['clip', 'highlight', 'video', 'play', 'ace'],
  Recruitment: ['recruit', 'looking for', 'lft', 'join', 'clan', 'squad'],
  Results: ['result', 'won', 'win', 'placed', 'victory', 'score'],
};

export function CommunityScreen() {
  const { colors } = useRushTheme();
  const { posts, refresh, loading } = usePosts();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Trending');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const list = [...posts];
    if (filter === 'Trending') return list.sort((a, b) => b.likes - a.likes || b.comments - a.comments);
    if (filter === 'Latest') return list;
    const keywords = FILTER_KEYWORDS[filter];
    return list.filter((p) => {
      const content = p.content.toLowerCase();
      return keywords.some((k) => content.includes(k));
    });
  }, [posts, filter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handlePost = async () => {
    if (!draft.trim() || posting) return;
    setPosting(true);
    try {
      await api.createPost(draft.trim());
      await refresh();
      toast.success('Post published!');
      setDraft('');
      setModalOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to post');
    } finally {
      setPosting(false);
    }
  };

  return (
    <>
      <Screen refreshing={refreshing} onRefresh={onRefresh}>
        <Text style={[styles.title, { color: colors.text }]}>Community</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.tab, { backgroundColor: filter === f ? colors.sparkSoft : colors.bgCard, borderColor: filter === f ? colors.spark : colors.border }]}
            >
              <Text style={{ color: filter === f ? colors.spark : colors.text2, fontWeight: '700', fontSize: FontSize.xs }}>{f}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Pressable onPress={() => setModalOpen(true)} style={[styles.compose, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={{ color: colors.text3 }}>Share an update with the community…</Text>
        </Pressable>

        {loading && posts.length === 0 ? (
          <ActivityIndicator color={colors.spark} style={{ marginTop: Spacing.s6 }} />
        ) : filtered.length === 0 ? (
          <Text style={{ color: colors.text3, textAlign: 'center', padding: Spacing.s6 }}>No posts in this filter yet</Text>
        ) : (
          filtered.map((p) => <PostCard key={p.id} post={p} onChanged={refresh} />)
        )}
      </Screen>

      <Pressable onPress={() => setModalOpen(true)} style={[styles.fab, { backgroundColor: colors.spark }]}>
        <Text style={{ color: '#FFF', fontSize: 24, fontWeight: '300' }}>+</Text>
      </Pressable>

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => !posting && setModalOpen(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.bgOverlay }]}>
          <View style={[styles.modal, { backgroundColor: colors.bgCard }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Create Post</Text>
            <TextInput
              multiline
              value={draft}
              onChangeText={setDraft}
              editable={!posting}
              placeholder="What's on your mind?"
              placeholderTextColor={colors.text3}
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
            />
            <View style={styles.modalActions}>
              <Pressable disabled={posting} onPress={() => setModalOpen(false)}><Text style={{ color: colors.text3 }}>Cancel</Text></Pressable>
              <Pressable
                onPress={handlePost}
                disabled={posting || !draft.trim()}
                style={[styles.postBtn, { backgroundColor: colors.spark, opacity: posting || !draft.trim() ? 0.6 : 1 }]}
              >
                {posting ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <ActivityIndicator color="#FFF" size="small" />
                    <Text style={{ color: '#FFF', fontWeight: '800' }}>Posting…</Text>
                  </View>
                ) : (
                  <Text style={{ color: '#FFF', fontWeight: '800' }}>Post</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '900', paddingHorizontal: Spacing.s5, marginBottom: Spacing.s3 },
  tabs: { paddingHorizontal: Spacing.s5, gap: Spacing.s2, marginBottom: Spacing.s4 },
  tab: { paddingHorizontal: Spacing.s3, paddingVertical: Spacing.s2, borderRadius: Radius.full, borderWidth: 1 },
  compose: { marginHorizontal: Spacing.s5, padding: Spacing.s4, borderRadius: Radius.md, borderWidth: 1, marginBottom: Spacing.s4 },
  fab: { position: 'absolute', right: Spacing.s5, bottom: Spacing.s6, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modal: { padding: Spacing.s5, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl },
  modalTitle: { fontSize: FontSize.xl, fontWeight: '800', marginBottom: Spacing.s4 },
  input: { minHeight: 120, borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s4, textAlignVertical: 'top' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.s4 },
  postBtn: { paddingHorizontal: Spacing.s5, paddingVertical: Spacing.s3, borderRadius: Radius.md, minWidth: 100, alignItems: 'center' },
});
