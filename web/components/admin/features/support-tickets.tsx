// @ts-nocheck
'use client';
import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, CheckCircle, Ban } from 'lucide-react';
import { api } from '@/lib/api/client';
import { toast } from '@/lib/notify';

export default function SupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const bottomRef = useRef(null);

  const loadTickets = () => {
    api.adminSupportTickets()
      .then((data) => {
        setTickets(
          (data ?? []).map((t) => ({
            id: t.id,
            user: t.user?.gamertag ?? 'Unknown',
            subject: t.subject ?? 'Support',
            category: t.category ?? 'general',
            status: t.status ?? 'open',
            time: t.created_at ? new Date(t.created_at).toLocaleString() : '—',
          })),
        );
      })
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
    const id = setInterval(loadTickets, 12000);
    return () => clearInterval(id);
  }, []);

  const mapMessages = (data) =>
    (data ?? []).map((m) => ({
      id: m.id,
      content: m.content,
      isStaff: m.is_staff,
      sender: m.sender?.gamertag ?? (m.is_staff ? 'Staff' : 'Player'),
      time: m.created_at ? new Date(m.created_at).toLocaleString() : '',
    }));

  const refreshMessages = async (ticketId) => {
    const data = await api.adminSupportMessages(ticketId);
    setMessages(mapMessages(data));
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
  };

  // Live updates while Review modal is open (poll + Supabase realtime)
  useEffect(() => {
    if (!active?.id) return;

    let unsubscribe = () => {};
    let cancelled = false;

    const poll = setInterval(() => {
      refreshMessages(active.id).catch(() => {});
    }, 2500);

    (async () => {
      try {
        const { subscribeToTable } = await import('@/lib/realtime/client');
        unsubscribe = await subscribeToTable(`admin-support-${active.id}`, 'support_messages', {
          event: 'INSERT',
          filter: `ticket_id=eq.${active.id}`,
          onChange: () => {
            if (!cancelled) refreshMessages(active.id).catch(() => {});
          },
        });
      } catch {
        // polling still covers updates
      }
    })();

    return () => {
      cancelled = true;
      clearInterval(poll);
      unsubscribe();
    };
  }, [active?.id]);

  const openReview = async (t) => {
    setActive(t);
    setLoadingMsgs(true);
    setReply('');
    try {
      await refreshMessages(t.id);
    } catch (e) {
      toast.error(e.message ?? 'Failed to load messages');
      setMessages([]);
    } finally {
      setLoadingMsgs(false);
    }
  };

  const sendReply = async () => {
    if (!active || !reply.trim() || sending) return;
    setSending(true);
    try {
      await api.adminSupportReply(active.id, reply.trim());
      setReply('');
      toast.success('Reply sent — player notified');
      await refreshMessages(active.id);
      loadTickets();
    } catch (e) {
      toast.error(e.message ?? 'Reply failed');
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (status) => {
    if (!active) return;
    try {
      await api.adminSupportUpdateStatus(active.id, status);
      toast.success(`Ticket marked ${status}`);
      setActive({ ...active, status });
      loadTickets();
    } catch (e) {
      toast.error(e.message ?? 'Update failed');
    }
  };

  const open = tickets.filter((t) => t.status === 'open');
  const resolved = tickets.filter((t) => t.status === 'resolved');
  const closed = tickets.filter((t) => t.status === 'closed' || t.status === 'rejected');

  const TicketCard = ({ t }) => (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-3)' }}>{String(t.id).slice(0, 8)}</span>
        <span style={{ fontSize: '11px', color: 'var(--text-2)' }}>{t.time}</span>
      </div>
      <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>{t.user}</div>
      <div style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '4px' }}>{t.subject}</div>
      <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '12px' }}>{t.category}</div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
        <button
          type="button"
          onClick={() => openReview(t)}
          style={{ background: 'var(--spark)', color: '#FFF', border: 'none', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
        >
          <MessageSquare size={14} /> Review
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>Support & Disputes</h1>
      <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 24 }}>
        Mobile app support chat appears here. Review opens the live thread — replies notify the player.
      </p>
      {loading ? (
        <div style={{ color: 'var(--text-3)' }}>Loading tickets…</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
          {[
            { title: 'OPEN (Requires Action)', color: 'var(--spark)', list: open, empty: 'No open tickets.' },
            { title: 'RESOLVED', color: '#2ecc71', list: resolved, empty: 'None yet.' },
            { title: 'CLOSED', color: 'var(--text-3)', list: closed, empty: 'None yet.' },
          ].map((col) => (
            <div key={col.title} style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: col.color }}>{col.title}</h3>
                <span style={{ background: 'rgba(255,107,44,0.1)', color: col.color, padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: '800' }}>{col.list.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {col.list.length === 0 ? (
                  <div style={{ color: 'var(--text-3)', textAlign: 'center', padding: '16px' }}>{col.empty}</div>
                ) : (
                  col.list.map((t) => <TicketCard key={t.id} t={t} />)
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {active && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 80, padding: 16 }}>
          <div style={{ width: '100%', maxWidth: 560, maxHeight: '85vh', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 800 }}>{active.user} · {active.subject}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{String(active.id).slice(0, 8)} · {active.status}</div>
              </div>
              <button type="button" onClick={() => setActive(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {loadingMsgs ? (
                <div style={{ color: 'var(--text-3)', textAlign: 'center' }}>Loading…</div>
              ) : messages.length === 0 ? (
                <div style={{ color: 'var(--text-3)', textAlign: 'center' }}>No messages yet</div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} style={{ alignSelf: m.isStaff ? 'flex-end' : 'flex-start', maxWidth: '85%', background: m.isStaff ? 'rgba(255,107,44,0.15)' : 'var(--bg-inset)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{m.sender} · {m.time}</div>
                    <div style={{ fontSize: 14, color: 'var(--text)' }}>{m.content}</div>
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>
            <div style={{ padding: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => setStatus('resolved')} style={{ background: 'transparent', border: '1px solid #2ecc71', color: '#2ecc71', borderRadius: 6, padding: '8px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle size={14} /> Resolve
              </button>
              <button type="button" onClick={() => setStatus('closed')} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-2)', borderRadius: 6, padding: '8px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Ban size={14} /> Close
              </button>
            </div>
            <div style={{ padding: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendReply()}
                placeholder="Reply as support staff…"
                style={{ flex: 1, background: 'var(--bg-inset)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', outline: 'none' }}
              />
              <button type="button" disabled={sending || !reply.trim()} onClick={sendReply} style={{ background: 'var(--spark)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 14px', fontWeight: 800, cursor: 'pointer', opacity: sending || !reply.trim() ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Send size={14} /> Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
