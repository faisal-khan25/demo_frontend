import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './ChatWindow.css';

export default function ChatWindow({ applicationId, recipientName, onClose, embedded = false }) {
  const { user } = useAuth();
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(true);
  const [sending, setSending]     = useState(false);
  const [error, setError]         = useState('');
  const bottomRef                 = useRef(null);
  const pollRef                   = useRef(null);

  const fetchMessages = useCallback(async () => {
    try {
      const { data } = await api.get(`/api/chat/application/${applicationId}/messages`);
      setMessages(data);
      setError('');
    } catch {
      setError('Failed to load messages.');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchMessages();
    // Poll every 5 seconds for new messages
    pollRef.current = setInterval(fetchMessages, 5000);
    return () => clearInterval(pollRef.current);
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/api/chat/application/${applicationId}/messages`, { content: trimmed });
      setMessages(prev => [...prev, data]);
      setInput('');
    } catch {
      setError('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const isOwn = (msg) => msg.senderId === user?.id;

  return (
    <div className={`chat-window ${embedded ? 'chat-window--embedded' : 'chat-window--modal'}`}>
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="chat-avatar">{recipientName?.charAt(0)?.toUpperCase() || '?'}</div>
          <div>
            <div className="chat-header-name">{recipientName || 'Recruiter'}</div>
            <div className="chat-header-sub">Hiring Conversation</div>
          </div>
        </div>
        {onClose && (
          <button className="chat-close-btn" onClick={onClose} aria-label="Close chat">✕</button>
        )}
      </div>

      {/* Messages area */}
      <div className="chat-messages">
        {loading && (
          <div className="chat-center-msg">Loading messages…</div>
        )}
        {!loading && messages.length === 0 && (
          <div className="chat-center-msg chat-empty">
            <span className="chat-empty-icon">💬</span>
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-msg-row ${isOwn(msg) ? 'chat-msg-row--own' : 'chat-msg-row--other'}`}>
            {!isOwn(msg) && (
              <div className="chat-msg-avatar">{msg.senderName?.charAt(0)?.toUpperCase()}</div>
            )}
            <div className="chat-msg-bubble-wrap">
              {!isOwn(msg) && <div className="chat-msg-sender">{msg.senderName}</div>}
              <div className={`chat-msg-bubble ${isOwn(msg) ? 'chat-bubble--own' : 'chat-bubble--other'}`}>
                {msg.content}
              </div>
              <div className="chat-msg-time">
                {formatTime(msg.sentAt)}
                {isOwn(msg) && (
                  <span className="chat-read-tick">{msg.read ? ' ✓✓' : ' ✓'}</span>
                )}
              </div>
            </div>
          </div>
        ))}
        {error && <div className="chat-error">{error}</div>}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="chat-input-area">
        <textarea
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type a message… (Enter to send)"
          rows={1}
          disabled={sending}
        />
        <button
          className={`chat-send-btn ${sending ? 'chat-send-btn--loading' : ''}`}
          onClick={sendMessage}
          disabled={!input.trim() || sending}
          aria-label="Send"
        >
          {sending ? '…' : '➤'}
        </button>
      </div>
    </div>
  );
}