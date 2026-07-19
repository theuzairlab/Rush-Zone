// @ts-nocheck
'use client';
import { useState, useEffect } from 'react';
import { Search, MessageSquare, ShieldCheck, Sword, Send, CheckCircle, XCircle, X, Lock, Unlock, Clock } from 'lucide-react';
import { api } from '@/lib/api/client';
import { subscribeToTable } from '@/lib/realtime/client';

export default function LiveLobbies() {
  const [selectedLobby, setSelectedLobby] = useState(null);
  const [message, setMessage] = useState('');
  const [lobbies, setLobbies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = () => {
      api.openMatches()
        .then((data) => {
          const mapped = (data ?? []).map((m) => ({
            id: m.id,
            type: '1v1 Challenge',
            p1: m.player1?.gamertag ?? 'Player 1',
            p2: m.player2?.gamertag ?? 'Waiting…',
            stake: m.stake_amount,
            status: m.status,
            time: 'live',
          }));
          setLobbies(mapped);
          if (mapped.length && !selectedLobby) setSelectedLobby(mapped[0].id);
        })
        .catch(() => setLobbies([]))
        .finally(() => setLoading(false));
    };
    load();

    let unsubInsert = () => {};
    let unsubUpdate = () => {};
    Promise.all([
      subscribeToTable('admin-matches-insert', 'matches', { event: 'INSERT', authenticated: false, onChange: load }),
      subscribeToTable('admin-matches-update', 'matches', { event: 'UPDATE', authenticated: false, onChange: load }),
    ]).then(([a, b]) => {
      unsubInsert = a;
      unsubUpdate = b;
    });

    return () => {
      unsubInsert();
      unsubUpdate();
    };
  }, []);

  const selected = lobbies.find((l) => l.id === selectedLobby);

  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    if (!selectedLobby) return;
    const loadChat = () => {
      api.matchMessages(selectedLobby)
        .then((msgs) => {
          setChatHistory(
            (msgs ?? []).map((m) => ({
              sender: m.senderGamertag ?? 'system',
              text: m.content,
            })),
          );
        })
        .catch(() => setChatHistory([]));
    };
    loadChat();
    const poll = setInterval(loadChat, 2500);
    let unsubscribe = () => {};
    subscribeToTable(`admin-match-chat-${selectedLobby}`, 'match_messages', {
      event: 'INSERT',
      filter: `match_id=eq.${selectedLobby}`,
      onChange: loadChat,
    }).then((fn) => {
      unsubscribe = fn;
    });
    return () => {
      clearInterval(poll);
      unsubscribe();
    };
  }, [selectedLobby]);

  const [isResolved, setIsResolved] = useState(false);
  const [isChatLocked, setIsChatLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3599);

  useEffect(() => {
    let timer;
    if (isResolved && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isResolved, timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleVerify = (winner) => {
    if (isResolved) return;
    setChatHistory(prev => [
      ...prev, 
      { sender: 'system', text: `${winner} has been verified as the winner. 1000 FC Escrow distributed.` },
      { sender: 'system', text: `SECURITY NOTICE: This match lobby and all associated chat logs will be automatically purged from the database in 1 hour.` }
    ]);
    setIsResolved(true);
    setIsChatLocked(true);
  };

  const handleRefund = () => {
    if (isResolved) return;
    setChatHistory(prev => [...prev, { sender: 'system', text: `Match Cancelled by Admin. 500 FC refunded to both players.` }]);
    setIsResolved(true);
  };

  const handleSendMessage = () => {
    if (!message.trim() || isResolved) return; // Admin can bypass lock, but not resolved status
    setChatHistory(prev => [...prev, { sender: 'admin', text: message }]);
    setMessage('');
  };

  const toggleChatLock = () => {
    setIsChatLocked(!isChatLocked);
    setChatHistory(prev => [...prev, { sender: 'system', text: `Supervisor has ${!isChatLocked ? 'locked' : 'unlocked'} the chat.` }]);
  };

  return (
    <div style={{ height: 'calc(100vh - 112px)', display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px', flexShrink: 0 }}>Live Lobbies & Match Verification</h1>

      <div style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        
        {/* Left Sidebar: Active Lobbies */}
        <div className="card" style={{ width: '350px', display: 'flex', flexDirection: 'column', padding: 0 }}>
          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-active)' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '12px' }}>Active Lobbies</h2>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
              <input 
                type="text" 
                placeholder="Search gamertag or ID..." 
                style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', padding: '8px 12px 8px 36px', borderRadius: '6px', color: 'var(--text)', outline: 'none', fontSize: '13px' }}
              />
            </div>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: '24px', color: 'var(--text-3)', textAlign: 'center' }}>Loading…</div>
            ) : lobbies.length === 0 ? (
              <div style={{ padding: '24px', color: 'var(--text-3)', textAlign: 'center' }}>No active lobbies.</div>
            ) : lobbies.map(lobby => (
              <div 
                key={lobby.id} 
                onClick={() => setSelectedLobby(lobby.id)}
                style={{ padding: '16px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: selectedLobby === lobby.id ? 'rgba(255,107,44,0.1)' : 'transparent', borderLeft: selectedLobby === lobby.id ? '3px solid var(--spark)' : '3px solid transparent', transition: 'all 0.2s' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--spark)', fontWeight: '700', textTransform: 'uppercase' }}>{lobby.type}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>{lobby.time}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: '800', fontSize: '14px' }}>
                  <span>{lobby.p1}</span>
                  <Sword size={14} color="var(--text-3)" />
                  <span>{lobby.p2}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-2)' }}>Stake: {lobby.stake} FC</span>
                  <span style={{ 
                    fontSize: '11px', fontWeight: '700', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase',
                    background: lobby.status === 'dispute' ? 'rgba(255,69,0,0.1)' : 'var(--bg)',
                    color: lobby.status === 'dispute' ? '#FF4500' : 'var(--text-2)'
                  }}>
                    {lobby.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Area: Chat & Actions */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Supervisor Action Bar */}
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '800' }}>Match #LOBBY-10{selectedLobby}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>Total Escrow: 1000 FC • Awaiting Verification</div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button disabled={isResolved} onClick={() => handleVerify('PHANTOM')} style={{ background: isResolved ? 'var(--bg-active)' : 'rgba(46, 204, 113, 0.1)', color: isResolved ? 'var(--text-3)' : '#2ecc71', border: isResolved ? '1px solid var(--border)' : '1px solid rgba(46, 204, 113, 0.3)', borderRadius: '6px', padding: '10px 16px', fontSize: '13px', fontWeight: '700', cursor: isResolved ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={16} /> Verify PHANTOM Win
              </button>
              <button disabled={isResolved} onClick={() => handleVerify('NOVA')} style={{ background: isResolved ? 'var(--bg-active)' : 'rgba(46, 204, 113, 0.1)', color: isResolved ? 'var(--text-3)' : '#2ecc71', border: isResolved ? '1px solid var(--border)' : '1px solid rgba(46, 204, 113, 0.3)', borderRadius: '6px', padding: '10px 16px', fontSize: '13px', fontWeight: '700', cursor: isResolved ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={16} /> Verify NOVA Win
              </button>
              <button disabled={isResolved} onClick={handleRefund} style={{ background: isResolved ? 'var(--bg-active)' : 'var(--bg)', color: isResolved ? 'var(--text-3)' : '#FF4500', border: isResolved ? '1px solid var(--border)' : '1px solid rgba(255,69,0,0.3)', borderRadius: '6px', padding: '10px 16px', fontSize: '13px', fontWeight: '700', cursor: isResolved ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <XCircle size={16} /> Cancel & Refund
              </button>
            </div>
          </div>

          {/* Chat Window */}
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', position: 'relative' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-active)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={16} color="var(--spark)" />
                <span style={{ fontWeight: '700', fontSize: '14px' }}>Live Match Chat</span>
              </div>
              <button 
                onClick={toggleChatLock}
                style={{ background: isChatLocked ? 'rgba(255, 69, 0, 0.1)' : 'var(--bg)', color: isChatLocked ? '#FF4500' : 'var(--text-3)', border: isChatLocked ? '1px solid rgba(255, 69, 0, 0.3)' : '1px solid var(--border)', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                {isChatLocked ? <><Lock size={12}/> Chat Locked</> : <><Unlock size={12}/> Chat Active</>}
              </button>
            </div>
            
            {isResolved && (
              <div style={{ background: 'rgba(0, 198, 255, 0.1)', borderBottom: '1px solid rgba(0, 198, 255, 0.2)', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#00C6FF', fontSize: '12px', fontWeight: '700' }}>
                <Clock size={14} /> Lobby scheduled for auto-deletion in {formatTime(timeLeft)}
              </div>
            )}
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {chatHistory.map((msg, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.sender === 'system' ? 'center' : msg.sender === 'admin' ? 'flex-end' : 'flex-start' }}>
                  {msg.sender === 'system' && (
                    <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '16px', fontSize: '11px', color: 'var(--text-3)', fontWeight: '600' }}>
                      {msg.text}
                    </div>
                  )}
                  {msg.sender !== 'system' && (
                    <div style={{ maxWidth: '70%' }}>
                      <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '4px', textAlign: msg.sender === 'admin' ? 'right' : 'left', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: msg.sender === 'admin' ? 'flex-end' : 'flex-start' }}>
                        {msg.sender === 'admin' && <ShieldCheck size={12} color="var(--spark)" />}
                        {msg.sender === 'admin' ? 'YOU (Supervisor)' : msg.sender}
                      </div>
                      <div style={{ 
                        background: msg.sender === 'admin' ? 'var(--spark-gradient)' : 'var(--bg)', 
                        border: msg.sender === 'admin' ? 'none' : '1px solid var(--border)',
                        padding: '12px 16px', 
                        borderRadius: '12px', 
                        fontSize: '13px', 
                        lineHeight: '1.4',
                        color: msg.sender === 'admin' ? '#FFF' : 'var(--text)',
                        borderBottomRightRadius: msg.sender === 'admin' ? '4px' : '12px',
                        borderBottomLeftRadius: msg.sender !== 'admin' ? '4px' : '12px',
                      }}>
                        {msg.text}
                      </div>
                      {msg.attachment && (
                        <div onClick={() => setSelectedImage(msg.attachment)} style={{ marginTop: '8px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'zoom-in' }}>
                          <img src={msg.attachment} alt="Evidence" style={{ width: '100%', display: 'block' }} />
                          <div style={{ padding: '8px', background: 'var(--bg-active)', fontSize: '11px', fontWeight: '600', color: 'var(--text-2)', textAlign: 'center' }}>
                            View Full Scoreboard
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{ padding: '16px', borderTop: '1px solid var(--border)', background: 'var(--bg-active)', display: 'flex', gap: '12px' }}>
              <input 
                type="text" 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={isChatLocked ? "Chat is locked for users. Type admin override..." : "Type a message as Supervisor..."}
                disabled={isResolved}
                style={{ flex: 1, background: 'var(--bg)', border: '1px solid var(--border)', padding: '12px 16px', borderRadius: '8px', color: 'var(--text)', outline: 'none', fontSize: '13px', opacity: isResolved ? 0.5 : 1 }}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
              />
              <button 
                onClick={handleSendMessage}
                disabled={isResolved}
                style={{ background: isResolved ? 'var(--bg-active)' : 'var(--spark)', color: isResolved ? 'var(--text-3)' : '#FFF', border: 'none', padding: '0 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: isResolved ? 'not-allowed' : 'pointer' }}
              >
                <Send size={18} />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Image Zoom Modal */}
      {selectedImage && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '40px' }} onClick={() => setSelectedImage(null)}>
          <button style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#FFF', padding: '12px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={24} />
          </button>
          <img src={selectedImage} alt="Full Evidence" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '8px', border: '2px solid var(--border)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }} onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
