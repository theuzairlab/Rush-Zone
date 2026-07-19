// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { Check, X, DollarSign, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api/client';
import { toast, confirm } from '@/lib/notify';

const TABS = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Verified' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
];

function mapTx(tx) {
  return {
    id: tx.id,
    type: tx.type === 'deposit' ? 'Deposit' : tx.type === 'withdraw' ? 'Withdraw' : tx.type,
    amount: tx.amount,
    user: tx.type === 'deposit' ? tx.receiver?.gamertag : tx.sender?.gamertag,
    tid: tx.tid,
    number: tx.tid,
    method: tx.title?.includes('Jazz') ? 'JazzCash' : 'Easypaisa',
    status: tx.status,
    time: tx.created_at ? new Date(tx.created_at).toLocaleString() : '—',
  };
}

export default function Financials() {
  const [tab, setTab] = useState('pending');
  const [transactions, setTransactions] = useState([]);
  const [pendingVolume, setPendingVolume] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = (status = tab) => {
    setLoading(true);
    const query = status === 'all' ? undefined : status;
    Promise.all([
      api.adminTransactions(query),
      api.adminTransactions('pending'),
    ])
      .then(([data, pending]) => {
        setTransactions((data ?? []).map(mapTx));
        setPendingVolume((pending ?? []).reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0));
      })
      .catch(() => {
        setTransactions([]);
        setPendingVolume(0);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(tab); }, [tab]);

  // Poll for new pending deposits every 10s while on pending tab
  useEffect(() => {
    if (tab !== 'pending') return;
    const id = setInterval(() => load('pending'), 10000);
    return () => clearInterval(id);
  }, [tab]);

  const handleApprove = async (id) => {
    try {
      await toast.promise(api.adminApproveTransaction(id), {
        loading: 'Approving transaction…',
        success: 'Transaction approved — user notified',
        error: 'Approve failed',
      });
      load();
    } catch {}
  };

  const handleReject = async (id) => {
    const ok = await confirm({
      title: 'Reject transaction?',
      message: 'Deposit will not be credited. Withdrawal FC will be refunded.',
      destructive: true,
      confirmLabel: 'Reject',
    });
    if (!ok) return;
    try {
      await api.adminRejectTransaction(id);
      toast.success('Transaction rejected');
      load();
    } catch (e) {
      toast.error(e.message ?? 'Reject failed');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Financial Ledger (1 FC = 1 PKR)</h1>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button onClick={() => load()} style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text)' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <div className="card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarSign size={16} color="#2ecc71" />
            <span style={{ fontSize: '13px', color: 'var(--text-3)', fontWeight: '600' }}>Pending Volume:</span>
            <span style={{ fontSize: '14px', fontWeight: '800' }}>{loading ? '…' : pendingVolume.toLocaleString()} FC</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '10px 18px',
              borderRadius: 8,
              border: tab === t.id ? '1px solid var(--spark)' : '1px solid var(--border)',
              background: tab === t.id ? 'rgba(255,107,44,0.1)' : 'var(--bg-inset)',
              color: tab === t.id ? 'var(--spark)' : 'var(--text-2)',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-active)', textAlign: 'left' }}>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>ID & TIME</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>USER</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>TYPE & METHOD</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>AMOUNT (FC)</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>TID / NUMBER</th>
              <th style={{ padding: '16px', fontWeight: '600', fontSize: '13px', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>STATUS / ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)' }}>Loading…</td></tr>
            ) : transactions.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)' }}>No transactions in this tab.</td></tr>
            ) : transactions.map(tx => (
              <tr key={tx.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '16px' }}>
                  <div style={{ fontWeight: '700', fontSize: '14px' }}>{String(tx.id).slice(0, 8)}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>{tx.time}</div>
                </td>
                <td style={{ padding: '16px', fontWeight: '600' }}>{tx.user ?? '—'}</td>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase',
                      background: tx.type === 'Deposit' ? 'rgba(46, 204, 113, 0.1)' : 'rgba(255, 69, 0, 0.1)',
                      color: tx.type === 'Deposit' ? '#2ecc71' : '#FF4500'
                    }}>
                      {tx.type}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-2)' }}>via {tx.method}</span>
                  </div>
                </td>
                <td style={{ padding: '16px', fontWeight: '800', fontSize: '16px' }}>
                  {tx.type === 'Deposit' ? '+' : '-'}{tx.amount}
                </td>
                <td style={{ padding: '16px', fontFamily: 'monospace', fontSize: '14px', color: 'var(--spark)' }}>
                  {tx.tid || tx.number || '—'}
                </td>
                <td style={{ padding: '16px' }}>
                  {tx.status === 'pending' ? (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleApprove(tx.id)} style={{ background: '#2ecc71', color: '#000', border: 'none', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={14} /> Approve
                      </button>
                      <button onClick={() => handleReject(tx.id)} style={{ background: 'var(--bg)', color: '#FFF', border: '1px solid var(--border)', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <X size={14} /> Reject
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '12px', fontWeight: '700', color: tx.status === 'approved' ? '#2ecc71' : 'var(--text-3)', textTransform: 'uppercase' }}>{tx.status}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
