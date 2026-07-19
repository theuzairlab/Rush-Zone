// @ts-nocheck
'use client';
import { useRef, useState } from 'react';
import { Send, Image as ImageIcon, Pin, Megaphone, ShieldAlert, FileText, X } from 'lucide-react';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';

export default function Announcements() {
  const [content, setContent] = useState('');
  const [type, setType] = useState('announcement');
  const [isPinned, setIsPinned] = useState(false);
  const [posting, setPosting] = useState(false);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleAttach = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setMediaUrl(res.url);
      toast.success('Image uploaded to ImageKit');
    } catch (err) {
      toast.error(err.message ?? 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    const prefix = type === 'warning' ? '⚠️ WARNING: ' : type === 'rule' ? '📋 RULE: ' : '📢 ';
    setPosting(true);
    try {
      await api.createPost(
        `${prefix}${content.trim()}${isPinned ? ' [PINNED]' : ''}`,
        mediaUrl || undefined,
      );
      toast.success('Announcement posted to community feed!');
      setContent('');
      setIsPinned(false);
      setMediaUrl(null);
    } catch (err) {
      toast.error(err.message ?? 'Failed to post announcement');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px' }}>Global Announcements</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700' }}>Create New Post</h2>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              type="button"
              onClick={() => setType('announcement')}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: type === 'announcement' ? '1px solid var(--spark)' : '1px solid var(--border)', background: type === 'announcement' ? 'rgba(255,107,44,0.1)' : 'var(--bg)', color: type === 'announcement' ? 'var(--spark)' : 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              <Megaphone size={16} /> Announcement
            </button>
            <button 
              type="button"
              onClick={() => setType('rule')}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: type === 'rule' ? '1px solid #00C6FF' : '1px solid var(--border)', background: type === 'rule' ? 'rgba(0,198,255,0.1)' : 'var(--bg)', color: type === 'rule' ? '#00C6FF' : 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              <FileText size={16} /> Rule Update
            </button>
            <button 
              type="button"
              onClick={() => setType('warning')}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: type === 'warning' ? '1px solid #FF4500' : '1px solid var(--border)', background: type === 'warning' ? 'rgba(255,69,0,0.1)' : 'var(--bg)', color: type === 'warning' ? '#FF4500' : 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              <ShieldAlert size={16} /> Warning
            </button>
          </div>

          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your official message to the community..."
            style={{ width: '100%', minHeight: '150px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px', color: 'var(--text)', fontSize: '14px', resize: 'vertical', outline: 'none', fontFamily: 'var(--font-sans)' }}
          />

          {mediaUrl && (
            <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
              <img src={mediaUrl} alt="Attachment" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block' }} />
              <button
                type="button"
                onClick={() => setMediaUrl(null)}
                style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: 6, padding: 6, cursor: 'pointer', color: '#fff' }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                style={{ background: 'transparent', border: 'none', color: mediaUrl ? 'var(--spark)' : 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '6px', cursor: uploading ? 'wait' : 'pointer', fontWeight: '600' }}
              >
                <ImageIcon size={18} /> {uploading ? 'Uploading…' : mediaUrl ? 'Replace Image' : 'Attach Image'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleAttach} style={{ display: 'none' }} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: isPinned ? 'var(--spark)' : 'var(--text-3)', cursor: 'pointer', fontWeight: '600' }}>
                <input type="checkbox" checked={isPinned} onChange={() => setIsPinned(!isPinned)} style={{ display: 'none' }} />
                <Pin size={18} /> Pin to Top
              </label>
            </div>
            
            <button type="button" onClick={handlePost} disabled={!content.trim() || posting} style={{ background: content.trim() ? 'var(--spark-gradient)' : 'var(--bg-active)', color: content.trim() ? '#FFF' : 'var(--text-3)', border: 'none', padding: '12px 24px', borderRadius: '8px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', cursor: content.trim() && !posting ? 'pointer' : 'not-allowed', transition: 'all 0.2s', opacity: posting ? 0.7 : 1 }}>
              <Send size={16} /> {posting ? 'Posting…' : 'Broadcast'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-3)' }}>Mobile Feed Preview</h3>
          <div style={{ width: '100%', maxWidth: '350px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '16px', padding: '16px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--spark-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>👑</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '800' }}>TASEER</span>
                  <ShieldAlert size={14} color="var(--spark)" />
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>just now • Official {type.charAt(0).toUpperCase() + type.slice(1)}</div>
              </div>
              {isPinned && <Pin size={14} color="var(--spark)" />}
            </div>
            <div style={{ fontSize: '14px', lineHeight: '1.5', whiteSpace: 'pre-wrap', color: 'var(--text)' }}>
              {content || 'Your text will appear here...'}
            </div>
            {mediaUrl && (
              <img src={mediaUrl} alt="" style={{ width: '100%', borderRadius: 10, marginTop: 12 }} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
