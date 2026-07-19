// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { Plus, Trophy, Play, CheckCircle, X, Users, MapPin, Gamepad2, Coins, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';
import LiveLobbies from '@/components/admin/features/live-lobbies';

export default function Tournaments() {
  const [activeSubTab, setActiveSubTab] = useState('tournaments');
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [rosterList, setRosterList] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [expandedTeams, setExpandedTeams] = useState({});

  const toggleTeamExpand = (teamId) => {
    setExpandedTeams(prev => ({ ...prev, [teamId]: !prev[teamId] }));
  };

  // Form state
  const [formData, setFormData] = useState({
    name: '', mode: 'Battle Royale', map: 'Bermuda', type: 'ranked', entryFee: 0, prizePool: 0, slots: 50, startTime: ''
  });

  const loadTournaments = () => {
    api.tournaments()
      .then((data) => {
        setTournaments((data ?? []).map((t) => ({ ...t, roster: t.roster ?? [] })));
      })
      .catch((err) => {
        toast.error(err.message ?? 'Failed to load tournaments');
        setTournaments([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTournaments();
    const id = setInterval(loadTournaments, 15000);
    return () => clearInterval(id);
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: formData.name,
      map: formData.map,
      mode: formData.mode,
      type: formData.type || 'ranked',
      entryFee: Number(formData.entryFee),
      prizePool: Number(formData.prizePool),
      maxSlots: Number(formData.slots),
      startTime: formData.startTime || new Date().toISOString(),
      status: 'upcoming',
      banner: 'linear-gradient(135deg, #FF6B2C 0%, #FFD700 100%)',
    };
    try {
      const created = await api.createTournament(payload);
      setTournaments((prev) => [{ ...created, roster: [] }, ...prev]);
      toast.success('Tournament created');
      setIsCreateOpen(false);
      setFormData({ name: '', mode: 'Battle Royale', map: 'Bermuda', type: 'ranked', entryFee: 0, prizePool: 0, slots: 50, startTime: '' });
    } catch (err) {
      toast.error(err.message ?? 'Failed to create tournament');
    }
  };

  const openEdit = (t) => {
    setSelectedTournament(t.id);
    setFormData({
      name: t.name, mode: t.mode, map: t.map, type: t.type || 'squad', 
      entryFee: t.entryFee, prizePool: t.prizePool, slots: t.slots.total, startTime: t.startTime || ''
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await api.updateTournament(selectedTournament, {
        title: formData.name,
        map: formData.map,
        mode: formData.mode,
        type: formData.type,
        entryFee: Number(formData.entryFee),
        prizePool: Number(formData.prizePool),
        maxSlots: Number(formData.slots),
        startTime: formData.startTime || undefined,
      });
      setTournaments((prev) => prev.map((t) => (t.id === selectedTournament ? { ...t, ...updated } : t)));
      toast.success('Tournament updated');
      setIsEditOpen(false);
    } catch (err) {
      toast.error(err.message ?? 'Update failed');
    }
  };

  const openRoster = async (t) => {
    setSelectedTournament(t.id);
    setIsRosterOpen(true);
    setRosterLoading(true);
    try {
      const regs = await api.tournamentRegistrations(t.id);
      setRosterList(regs ?? []);
    } catch (err) {
      toast.error(err.message ?? 'Failed to load roster');
      setRosterList([]);
    } finally {
      setRosterLoading(false);
    }
  };

  const handleKickPlayer = async () => {
    toast.info('Player kick / refund lands in phase 2 — roster is read-only for now.');
  };

  const handleStartMatch = async (id) => {
    try {
      await api.updateTournament(id, { status: 'live' });
      setTournaments(prev => prev.map(t => t.id === id ? { ...t, status: 'live' } : t));
      toast.success('Tournament is live');
    } catch (err) {
      toast.error(err.message ?? 'Could not start');
    }
  };

  const handleFinalize = async (id) => {
    try {
      await api.updateTournament(id, { status: 'completed' });
      setTournaments(prev => prev.map(t => t.id === id ? { ...t, status: 'completed' } : t));
      toast.success('Tournament finalized');
    } catch (err) {
      toast.error(err.message ?? 'Could not finalize');
    }
  };

  return (
    <div>
      {/* Navigation sub-tabs at the top */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border)', marginBottom: '28px' }}>
        <button 
          onClick={() => setActiveSubTab('tournaments')} 
          style={{ padding: '12px 20px', background: 'transparent', border: 'none', color: activeSubTab === 'tournaments' ? 'var(--spark)' : 'var(--text-3)', borderBottom: activeSubTab === 'tournaments' ? '2px solid var(--spark)' : '2px solid transparent', cursor: 'pointer', fontWeight: '700', fontSize: '14px', transition: 'all 0.2s' }}
        >
          Tournament Brackets
        </button>
        <button 
          onClick={() => setActiveSubTab('lobbies')} 
          style={{ padding: '12px 20px', background: 'transparent', border: 'none', color: activeSubTab === 'lobbies' ? 'var(--spark)' : 'var(--text-3)', borderBottom: activeSubTab === 'lobbies' ? '2px solid var(--spark)' : '2px solid transparent', cursor: 'pointer', fontWeight: '700', fontSize: '14px', transition: 'all 0.2s' }}
        >
          Live Match Lobbies
        </button>
      </div>

      {activeSubTab === 'lobbies' ? (
        <LiveLobbies />
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Tournament Control</h1>
            <button className="btn-primary" onClick={() => setIsCreateOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} /> Create Tournament
            </button>
          </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-active)', textAlign: 'left' }}>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>TOURNAMENT NAME</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>FEE / PRIZE</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>SLOTS</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>STATUS</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>QUICK ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: 24, textAlign: 'center', color: 'var(--text-3)' }}>Loading tournaments…</td>
              </tr>
            ) : tournaments.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 24, textAlign: 'center', color: 'var(--text-3)' }}>No tournaments yet — create one to go live.</td>
              </tr>
            ) : tournaments.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '16px' }}>
                  <div style={{ fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Trophy size={16} color="var(--spark)" /> {t.name}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{t.mode} • {t.map}</span>
                    <span style={{ textTransform: 'uppercase', fontWeight: '800', fontSize: '10px', color: 'var(--spark)', background: 'var(--spark-soft)', padding: '2px 6px', borderRadius: '4px' }}>{t.type}</span>
                  </div>
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ fontSize: '13px' }}>Fee: <span style={{ color: 'var(--text-2)' }}>{t.entryFee} FC</span></div>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--spark)' }}>Prize: {t.prizePool} FC</div>
                </td>
                <td style={{ padding: '16px', fontSize: '13px' }}>
                  {t.slots.filled} / {t.slots.total}
                </td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase',
                    background: t.status === 'live' ? 'rgba(255,69,0,0.1)' : t.status === 'upcoming' ? 'rgba(0, 198, 255, 0.1)' : 'rgba(46, 204, 113, 0.1)',
                    color: t.status === 'live' ? '#FF4500' : t.status === 'upcoming' ? '#00C6FF' : '#2ecc71'
                  }}>
                    {t.status}
                  </span>
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {t.status === 'upcoming' && (
                      <button onClick={() => handleStartMatch(t.id)} style={{ background: 'rgba(255,69,0,0.1)', color: '#FF4500', border: '1px solid rgba(255,69,0,0.3)', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Play size={14} /> Start Match
                      </button>
                    )}
                    {t.status === 'live' && (
                      <button onClick={() => handleFinalize(t.id)} style={{ background: 'rgba(46, 204, 113, 0.1)', color: '#2ecc71', border: '1px solid rgba(46, 204, 113, 0.3)', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle size={14} /> Finalize
                      </button>
                    )}
                    <button onClick={() => openRoster(t)} style={{ background: 'var(--bg)', color: '#00C6FF', border: '1px solid rgba(0,198,255,0.3)', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Users size={14} /> Roster
                    </button>
                    <button onClick={() => openEdit(t)} style={{ background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                      Edit
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {isCreateOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '500px', maxHeight: '90vh', overflowY: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800' }}>Create New Tournament</h2>
              <button type="button" onClick={() => setIsCreateOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>TOURNAMENT NAME</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} placeholder="e.g. Summer Championship" />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><Gamepad2 size={12}/> GAME MODE</label>
                  <select value={formData.mode} onChange={e => setFormData({...formData, mode: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }}>
                    <option value="Battle Royale">Battle Royale</option>
                    <option value="Clash Squad">Clash Squad</option>
                    <option value="Lone Wolf">Lone Wolf</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><MapPin size={12}/> MAP</label>
                  <select value={formData.map} onChange={e => setFormData({...formData, map: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }}>
                    <option value="Bermuda">Bermuda</option>
                    <option value="Purgatory">Purgatory</option>
                    <option value="Kalahari">Kalahari</option>
                    <option value="Alpyne">Alpyne</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><Coins size={12}/> ENTRY FEE (FC)</label>
                  <input required type="number" value={formData.entryFee} onChange={e => setFormData({...formData, entryFee: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><Trophy size={12}/> PRIZE POOL (FC)</label>
                  <input required type="number" value={formData.prizePool} onChange={e => setFormData({...formData, prizePool: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--spark)', fontWeight: '800', outline: 'none' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>CATEGORY</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }}>
                    <option value="ranked">Ranked</option>
                    <option value="open">Open</option>
                    <option value="squad">Squad</option>
                    <option value="solo">Solo</option>
                    <option value="duo">Duo</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>SLOTS</label>
                  <input required type="number" value={formData.slots} onChange={e => setFormData({...formData, slots: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>START TIME</label>
                  <input type="datetime-local" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
                </div>
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '8px', padding: '14px', fontSize: '14px' }}>Deploy Tournament</button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '500px', maxHeight: '90vh', overflowY: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800' }}>Edit Tournament</h2>
              <button type="button" onClick={() => setIsEditOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>TOURNAMENT NAME</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><Gamepad2 size={12}/> GAME MODE</label>
                  <select value={formData.mode} onChange={e => setFormData({...formData, mode: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }}>
                    <option value="Battle Royale">Battle Royale</option>
                    <option value="Clash Squad">Clash Squad</option>
                    <option value="Lone Wolf">Lone Wolf</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><MapPin size={12}/> MAP</label>
                  <select value={formData.map} onChange={e => setFormData({...formData, map: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }}>
                    <option value="Bermuda">Bermuda</option>
                    <option value="Purgatory">Purgatory</option>
                    <option value="Kalahari">Kalahari</option>
                    <option value="Alpyne">Alpyne</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><Coins size={12}/> ENTRY FEE (FC)</label>
                  <input required type="number" value={formData.entryFee} onChange={e => setFormData({...formData, entryFee: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}><Trophy size={12}/> PRIZE POOL (FC)</label>
                  <input required type="number" value={formData.prizePool} onChange={e => setFormData({...formData, prizePool: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--spark)', fontWeight: '800', outline: 'none' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>CATEGORY</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }}>
                    <option value="ranked">Ranked</option>
                    <option value="open">Open</option>
                    <option value="squad">Squad</option>
                    <option value="solo">Solo</option>
                    <option value="duo">Duo</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>SLOTS</label>
                  <input required type="number" value={formData.slots} onChange={e => setFormData({...formData, slots: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-2)', marginBottom: '8px' }}>START TIME</label>
                  <input type="datetime-local" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 12px', borderRadius: '6px', color: 'var(--text)', outline: 'none' }} />
                </div>
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '8px', padding: '14px', fontSize: '14px' }}>Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* Roster Modal */}
      {isRosterOpen && selectedTournament && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '500px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-active)' }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: '800' }}>Registered Roster</h2>
                <div style={{ fontSize: '12px', color: 'var(--spark)', fontWeight: '600', marginTop: '4px' }}>
                  {tournaments.find(t => t.id === selectedTournament)?.name}
                </div>
              </div>
              <button onClick={() => setIsRosterOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <div style={{ padding: '20px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-2)' }}>
                  Registered ({rosterList.length} / {tournaments.find(t => t.id === selectedTournament)?.slots.total ?? '—'})
                </div>
                <button
                  type="button"
                  onClick={() => openRoster({ id: selectedTournament })}
                  style={{ background: 'var(--bg)', color: '#00C6FF', border: '1px solid rgba(0,198,255,0.3)', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Refresh
                </button>
              </div>

              {rosterLoading ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-3)', fontSize: '13px' }}>Loading roster…</div>
              ) : rosterList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-3)', fontSize: '13px' }}>No players registered yet.</div>
              ) : (
                rosterList.map(team => {
                  const isExpanded = !!expandedTeams[team.id];
                  return (
                    <div key={team.id} style={{ background: 'var(--bg)', borderRadius: '8px', border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-active)', cursor: 'pointer' }} onClick={() => toggleTeamExpand(team.id)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {isExpanded ? <ChevronUp size={16} color="var(--text-3)" /> : <ChevronDown size={16} color="var(--text-3)" />}
                          <div>
                            <div style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text)' }}>{team.name}</div>
                            <div style={{ fontSize: '11px', color: '#2ecc71', fontWeight: '700', marginTop: '2px' }}>
                              {team.status || 'Registered'}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-3)' }}>UID {team.captain?.uid ?? '—'}</span>
                          <button onClick={(e) => { e.stopPropagation(); handleKickPlayer(); }} style={{ background: 'transparent', border: '1px solid rgba(255,69,0,0.3)', color: '#FF4500', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>
                            Kick
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div style={{ padding: '12px', background: 'var(--bg-card)', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: 'rgba(255,107,44,0.05)', borderRadius: '4px', borderLeft: '3px solid var(--spark)' }}>
                            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text)' }}>{team.captain?.name || team.name}</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-2)', fontFamily: 'monospace' }}>UID: {team.captain?.uid || '—'}</span>
                          </div>
                          {(team.members || []).map((m, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: 'var(--bg-active)', borderRadius: '4px', marginLeft: '12px' }}>
                              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-2)' }}>#{idx + 2} {m.name}</span>
                              <span style={{ fontSize: '12px', color: 'var(--text-3)', fontFamily: 'monospace' }}>UID: {m.uid}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )}
</div>
);
}
