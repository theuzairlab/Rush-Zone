// @ts-nocheck
'use client';
import { useEffect, useState } from 'react';
import { Save, Image as ImageIcon, Shield, Database, Cloud } from 'lucide-react';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';

export default function SettingsPanel() {
  const [me, setMe] = useState(null);
  const [health, setHealth] = useState(null);
  const [gamertag, setGamertag] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadTest, setUploadTest] = useState(null);

  useEffect(() => {
    api.me().then((u) => {
      setMe(u);
      setGamertag(u.gamertag ?? '');
      setBio(u.bio ?? '');
    }).catch(() => {});
    api.health().then(setHealth).catch(() => setHealth({ status: 'error' }));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        gamertag: gamertag.trim(),
        bio: bio.trim(),
      });
      setMe({ ...me, ...updated, email: me?.email });
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.message ?? 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const testImageKit = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadImage(file);
      setUploadTest(res);
      toast.success('ImageKit upload OK');
    } catch (err) {
      toast.error(err.message ?? 'Upload failed — check IMAGEKIT_* in backend .env');
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Settings</h1>
      <p style={{ color: 'var(--text-3)', marginBottom: 24, fontSize: 13 }}>
        Phase-1 admin settings — profile, platform health, and ImageKit storage.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        <form onSubmit={saveProfile} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="var(--spark)" /> Admin profile
          </h2>
          <div>
            <label style={labelStyle}>Gamertag</label>
            <input value={gamertag} onChange={(e) => setGamertag(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input value={me?.email ?? '—'} disabled style={{ ...inputStyle, opacity: 0.7 }} />
          </div>
          <div>
            <label style={labelStyle}>Role</label>
            <input value={me?.role ?? '—'} disabled style={{ ...inputStyle, opacity: 0.7 }} />
          </div>
          <div>
            <label style={labelStyle}>Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <button type="submit" disabled={saving} style={{ background: 'var(--spark)', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 16px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, width: 'fit-content', opacity: saving ? 0.7 : 1 }}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Database size={18} color="var(--spark)" /> Platform health
            </h2>
            <Row label="API" value={health?.status ?? '…'} ok={health?.status === 'ok'} />
            <Row label="Supabase" value={health?.supabase ?? '…'} ok={health?.supabase === 'connected'} />
            <Row label="ImageKit" value={health?.imagekit ?? '…'} ok={health?.imagekit === 'configured'} />
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Cloud size={18} color="var(--spark)" /> ImageKit storage
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-2)' }}>
              Uploads go to folder <code>rush-zone</code> via the Nest API (private key stays on the server).
            </p>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--spark)' }}>
              <ImageIcon size={16} /> Test upload
              <input type="file" accept="image/*" onChange={testImageKit} style={{ display: 'none' }} />
            </label>
            {uploadTest?.url && (
              <a href={uploadTest.url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#00C6FF', wordBreak: 'break-all' }}>
                {uploadTest.url}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, ok }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
      <span style={{ color: 'var(--text-3)' }}>{label}</span>
      <span style={{ fontWeight: 700, color: ok ? '#2ecc71' : 'var(--text)' }}>{value}</span>
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-2)', marginBottom: 8 };
const inputStyle = {
  width: '100%',
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '10px 12px',
  color: 'var(--text)',
  outline: 'none',
};
