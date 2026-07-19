// @ts-nocheck
'use client';
import { useEffect, useState } from 'react';
import { Activity, Users, Trophy, DollarSign } from 'lucide-react';
import { api } from '@/lib/api/client';

export default function Overview() {
  const [stats, setStats] = useState({ totalUsers: 0, liveTournaments: 0, totalPosts: 0, pendingTransactions: 0, pendingVolume: 0 });
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.adminOverview().catch(() => null),
      api.adminRecentPosts().catch(() => []),
    ]).then(([overview, recentPosts]) => {
      if (overview) setStats(overview);
      if (recentPosts?.length) setPosts(recentPosts);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px' }}>Dashboard Overview</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,107,44,0.1)', color: 'var(--spark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', fontWeight: '600', textTransform: 'uppercase' }}>Total Users</div>
            <div style={{ fontSize: '24px', fontWeight: '800' }}>{loading ? '…' : stats.totalUsers.toLocaleString()}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(46, 204, 113, 0.1)', color: '#2ecc71', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', fontWeight: '600', textTransform: 'uppercase' }}>Pending FC Volume</div>
            <div style={{ fontSize: '24px', fontWeight: '800' }}>{loading ? '…' : stats.pendingVolume.toLocaleString()}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(138, 43, 226, 0.1)', color: '#8A2BE2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Trophy size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', fontWeight: '600', textTransform: 'uppercase' }}>Live Tournaments</div>
            <div style={{ fontSize: '24px', fontWeight: '800' }}>{loading ? '…' : stats.liveTournaments}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255, 69, 0, 0.1)', color: '#FF4500', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', fontWeight: '600', textTransform: 'uppercase' }}>Pending Deposits</div>
            <div style={{ fontSize: '24px', fontWeight: '800' }}>{loading ? '…' : stats.pendingTransactions}</div>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>Recent Community Activity</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {posts.length ? posts.map((p) => (
          <div key={p.id} className="card" style={{ padding: '16px' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>
              {p.author?.gamertag ?? 'Unknown'} • {new Date(p.createdAt).toLocaleDateString()}
            </div>
            <div style={{ fontSize: '14px' }}>{p.content}</div>
          </div>
        )) : (
          <div className="card" style={{ padding: '16px', color: 'var(--text-3)' }}>No recent posts</div>
        )}
      </div>
    </div>
  );
}
