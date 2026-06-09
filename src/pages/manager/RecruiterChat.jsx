import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import ChatWindow from '../../components/chat/ChatWindow';
import './RecruiterChat.css';

export default function RecruiterChat() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [selected, setSelected]           = useState(null);
  const [error, setError]                 = useState('');

  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/api/chat/manager/conversations');
      setConversations(data);
      setError('');
    } catch {
      setError('Failed to load conversations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 8000);
    // Immediately refresh when ATS shortlisting completes
    window.addEventListener('ats:shortlisted', fetchConversations);
    return () => {
      clearInterval(interval);
      window.removeEventListener('ats:shortlisted', fetchConversations);
    };
  }, [fetchConversations]);

  const handleSelect = (conv) => {
    setSelected(conv);
    // Optimistically mark unread as 0 in list
    setConversations(prev =>
      prev.map(c => c.applicationId === conv.applicationId ? { ...c, unreadCount: 0 } : c)
    );
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    const diffDays = Math.floor((now - d) / 86400000);
    if (diffDays === 0) return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    if (diffDays === 1) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  return (
    <div className="rc-page">
      <div className="rc-header">
        <h1 className="rc-title">Recruiter Conversations</h1>
        <p className="rc-subtitle">Chat with shortlisted candidates regarding interviews and hiring updates</p>
      </div>

      <div className="rc-layout">
        {/* Sidebar */}
        <div className="rc-sidebar">
          <div className="rc-sidebar-header">
            <span>Conversations</span>
            {totalUnread > 0 && <span className="rc-badge">{totalUnread}</span>}
          </div>

          {loading && <div className="rc-loading">Loading…</div>}
          {error && <div className="rc-error">{error}</div>}

          {!loading && conversations.length === 0 && (
            <div className="rc-empty">
              <div className="rc-empty-icon">💬</div>
              <p>No shortlisted candidates yet.</p>
              <p className="rc-empty-hint">Shortlisted candidates will appear here.</p>
            </div>
          )}

          {conversations.map((conv) => (
            <div
              key={conv.applicationId}
              className={`rc-conv-item ${selected?.applicationId === conv.applicationId ? 'rc-conv-item--active' : ''} ${conv.unreadCount > 0 ? 'rc-conv-item--unread' : ''}`}
              onClick={() => handleSelect(conv)}
            >
              <div className="rc-conv-avatar">{conv.candidateName?.charAt(0)?.toUpperCase()}</div>
              <div className="rc-conv-info">
                <div className="rc-conv-top">
                  <span className="rc-conv-name">{conv.candidateName}</span>
                  <span className="rc-conv-time">{formatTime(conv.lastMessageAt)}</span>
                </div>
                <div className="rc-conv-job">{conv.jobTitle}</div>
                <div className="rc-conv-bottom">
                  <span className="rc-conv-preview">{conv.lastMessage || 'No messages yet'}</span>
                  {conv.unreadCount > 0 && (
                    <span className="rc-unread-badge">{conv.unreadCount}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Chat panel */}
        <div className="rc-chat-panel">
          {!selected ? (
            <div className="rc-no-selection">
              <div className="rc-no-selection-icon">💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a candidate from the left to start chatting.</p>
            </div>
          ) : (
            <div className="rc-chat-wrap">
              <div className="rc-chat-info-bar">
                <div className="rc-info-left">
                  <strong>{selected.candidateName}</strong>
                  <span className="rc-info-email">{selected.candidateEmail}</span>
                </div>
                <div className="rc-info-right">
                  <span className="rc-info-job">{selected.jobTitle}</span>
                  <span className="rc-status-badge rc-status-shortlisted">{selected.applicationStatus}</span>
                </div>
              </div>
              <ChatWindow
                applicationId={selected.applicationId}
                recipientName={selected.candidateName}
                embedded={true}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}