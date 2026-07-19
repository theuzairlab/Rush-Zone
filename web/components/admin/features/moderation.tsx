// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { Search, ShieldAlert, Trash2, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api/client';
import { toast, confirm } from '@/lib/notify';

export default function Moderation() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.adminRecentPosts()
      .then((data) => {
        setPosts(
          (data ?? []).map((p) => ({
            id: p.id,
            content: p.content,
            time: p.created_at ? new Date(p.created_at).toLocaleString() : '—',
            author: {
              id: p.author?.id,
              name: p.author?.gamertag ?? 'Unknown',
              is_verified: false,
              rank: { bg: 'linear-gradient(135deg, #FF6B2C, #FF8F47)' },
            },
          })),
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Delete post?',
      message: 'Permanently delete this community post?',
      destructive: true,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    try {
      await api.deletePost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Post deleted');
    } catch (e) {
      toast.error(e.message ?? 'Delete failed');
    }
  };

  const handleWarn = async (post) => {
    try {
      await api.adminWarnPost(post.id, `Warning for post: "${String(post.content).slice(0, 80)}"`);
      toast.success(`Warning sent to ${post.author.name} — they will see it in app notifications`);
    } catch (e) {
      toast.error(e.message ?? 'Warn failed');
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 112px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexShrink: 0 }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Content Moderation</h1>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input
            type="text"
            placeholder="Search content or authors..."
            style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)', padding: '10px 16px 10px 40px', borderRadius: '8px', color: 'var(--text)', outline: 'none', width: '300px' }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '8px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>Loading posts…</div>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>No posts to moderate.</div>
        ) : (
          posts.map(post => (
            <div key={post.id} className="card" style={{ display: 'flex', gap: '20px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: post.author.rank.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', color: '#000', flexShrink: 0 }}>
                {post.author.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {post.author.name}
                      {post.author.is_verified && <CheckCircle size={14} color="var(--spark)" />}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{post.time}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleWarn(post)} style={{ background: 'var(--bg)', color: '#FFD700', border: '1px solid rgba(255,215,0,0.3)', borderRadius: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldAlert size={14} /> Warn User
                    </button>
                    <button onClick={() => handleDelete(post.id)} style={{ background: 'rgba(255, 69, 0, 0.1)', color: '#FF4500', border: '1px solid rgba(255,69,0,0.3)', borderRadius: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
                <p style={{ marginTop: '12px', color: 'var(--text-2)', fontSize: '14px', lineHeight: '1.6' }}>
                  {post.content}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
