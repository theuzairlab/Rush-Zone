import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, TextInput, ActivityIndicator, Image } from 'react-native';
import { formatNumber } from '@/lib/data/mock';
import { api } from '@/lib/api/client';
import { toast, confirm } from '@/lib/notify';
import { useAuth } from '@/providers/auth-provider';
import { Card } from '@/components/ui/card';
import { VerifiedBadgeInline } from '@/components/verified-badge';
import { useRushTheme } from '@/providers/theme-provider';
import { FontSize, Radius, Spacing, getGradientColors } from '@/constants/rush-theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, MessageCircle, Trash2 } from 'lucide-react-native';

export type PostView = {
  id: string;
  content: string;
  mediaUrl?: string | null;
  time?: string;
  likes: number;
  comments: number;
  author: {
    id?: string;
    name: string;
    is_official?: boolean;
    rank?: { bg: string };
  };
};

type Props = {
  post: PostView;
  onChanged?: () => void;
};

export function PostCard({ post, onChanged }: Props) {
  const { colors } = useRushTheme();
  const { user } = useAuth();
  const [likes, setLikes] = useState(post.likes);
  const [comments, setComments] = useState(post.comments);
  const [liked, setLiked] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentList, setCommentList] = useState<Array<{ id: string; content: string; author?: string }>>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [sending, setSending] = useState(false);
  const grad = getGradientColors(post.author.rank?.bg ?? 'linear-gradient(135deg, #FF6B2C, #FF8F47)');
  const isOwner = user?.id && post.author.id === user.id;

  const handleLike = async () => {
    if (liked) return;
    try {
      await api.likePost(post.id);
      setLikes((n) => n + 1);
      setLiked(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not like');
    }
  };

  const openComments = async () => {
    setCommentOpen(true);
    setLoadingComments(true);
    try {
      const data = await api.postComments(post.id);
      setCommentList(data.map((c) => ({ id: c.id, content: c.content, author: c.author?.gamertag })));
    } catch {
      setCommentList([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const sendComment = async () => {
    if (!commentText.trim() || sending) return;
    setSending(true);
    try {
      await api.commentPost(post.id, commentText.trim());
      setComments((n) => n + 1);
      setCommentText('');
      const data = await api.postComments(post.id);
      setCommentList(data.map((c) => ({ id: c.id, content: c.content, author: c.author?.gamertag })));
      toast.success('Comment added');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Comment failed');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Delete post?',
      message: 'This cannot be undone.',
      destructive: true,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    try {
      await api.deletePost(post.id);
      toast.success('Post deleted');
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.header}>
          <LinearGradient colors={grad} style={styles.avatar}>
            <Text style={styles.avatarText}>{post.author.name.charAt(0)}</Text>
          </LinearGradient>
          <View style={styles.headerText}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: colors.text }]}>{post.author.name}</Text>
              {post.author.is_official && <VerifiedBadgeInline />}
            </View>
            <Text style={[styles.time, { color: colors.text3 }]}>{post.time ?? 'just now'}</Text>
          </View>
          {isOwner ? (
            <Pressable onPress={handleDelete} hitSlop={12} style={styles.iconHit}>
              <Trash2 size={16} color={colors.red} />
            </Pressable>
          ) : null}
        </View>
        <Pressable onPress={openComments}>
          <Text style={[styles.content, { color: colors.text2 }]}>{post.content}</Text>
        </Pressable>
        {post.mediaUrl ? (
          <Image
            source={{ uri: post.mediaUrl }}
            style={{ width: '100%', height: 180, borderRadius: Radius.md, marginTop: Spacing.s3 }}
            resizeMode="cover"
          />
        ) : null}
        <View style={[styles.actions, { borderTopColor: colors.border }]}>
          <Pressable onPress={handleLike} style={styles.actionBtn} hitSlop={8}>
            <Heart size={16} color={liked ? colors.spark : colors.text3} fill={liked ? colors.spark : 'transparent'} />
            <Text style={[styles.actionText, { color: liked ? colors.spark : colors.text3 }]}>{formatNumber(likes)}</Text>
          </Pressable>
          <Pressable onPress={openComments} style={styles.actionBtn} hitSlop={8}>
            <MessageCircle size={16} color={colors.text3} />
            <Text style={[styles.actionText, { color: colors.text3 }]}>{comments}</Text>
          </Pressable>
        </View>
      </Card>

      <Modal visible={commentOpen} transparent animationType="slide" onRequestClose={() => setCommentOpen(false)}>
        <Pressable style={[styles.modalOverlay, { backgroundColor: colors.bgOverlay }]} onPress={() => setCommentOpen(false)}>
          <Pressable style={[styles.modal, { backgroundColor: colors.bgCard }]} onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Comments</Text>
            {loadingComments ? (
              <ActivityIndicator color={colors.spark} />
            ) : commentList.length === 0 ? (
              <Text style={{ color: colors.text3, marginBottom: Spacing.s4 }}>No comments yet</Text>
            ) : (
              commentList.map((c) => (
                <View key={c.id} style={{ marginBottom: Spacing.s3 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: FontSize.sm }}>{c.author ?? 'Player'}</Text>
                  <Text style={{ color: colors.text2, fontSize: FontSize.sm }}>{c.content}</Text>
                </View>
              ))
            )}
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Write a comment…"
              placeholderTextColor={colors.text3}
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgInset }]}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setCommentOpen(false)}><Text style={{ color: colors.text3 }}>Close</Text></Pressable>
              <Pressable
                onPress={sendComment}
                disabled={sending}
                style={[styles.postBtn, { backgroundColor: colors.spark, opacity: sending ? 0.6 : 1 }]}
              >
                {sending ? <ActivityIndicator color="#FFF" /> : <Text style={{ color: '#FFF', fontWeight: '800' }}>Send</Text>}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: Spacing.s4, marginBottom: Spacing.s3 },
  header: { flexDirection: 'row', gap: Spacing.s3, marginBottom: Spacing.s3, alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFF', fontWeight: '900' },
  headerText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontWeight: '800', fontSize: FontSize.md },
  time: { fontSize: FontSize.xs, marginTop: 2 },
  content: { fontSize: FontSize.md, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: Spacing.s5, marginTop: Spacing.s3, paddingTop: Spacing.s3, borderTopWidth: 1 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 },
  actionText: { fontSize: FontSize.sm, fontWeight: '600' },
  iconHit: { padding: Spacing.s2 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modal: { padding: Spacing.s5, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, maxHeight: '70%' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: '800', marginBottom: Spacing.s4 },
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.s3, marginTop: Spacing.s3 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.s4 },
  postBtn: { paddingHorizontal: Spacing.s5, paddingVertical: Spacing.s3, borderRadius: Radius.md, minWidth: 80, alignItems: 'center' },
});
