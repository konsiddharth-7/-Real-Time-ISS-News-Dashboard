import { useState, useRef, useEffect } from 'react';
import useChatbot from '../hooks/useChatbot';

export default function Chatbot({ dashboardContext }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, loading, sendMessage, clearChat } = useChatbot();
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    sendMessage(text, dashboardContext);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const SUGGESTIONS = [
    'Where is the ISS right now?',
    'How fast is the ISS moving?',
    'Who is in space currently?',
    'What are the latest news headlines?',
  ];

  return (
    <>
      {/* Chat Window */}
      {open && (
        <div className="chatbot-window" id="chatbot-window">
          <div className="chat-header">
            <div className="chat-title">
              <span style={{ fontSize: 18 }}>🤖</span>
              ISS AI Assistant
              <span className="live-dot" />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn btn-sm"
                onClick={clearChat}
                id="chat-clear-btn"
                title="Clear chat"
              >🗑️</button>
              <button
                className="btn btn-sm"
                onClick={() => setOpen(false)}
                id="chat-close-btn"
              >✕</button>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`msg ${msg.role === 'user' ? 'msg-user' : 'msg-bot'}`}>
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="msg msg-bot" style={{ padding: '8px 14px' }}>
                <div className="typing-indicator">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && (
            <div style={{ padding: '0 12px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s, dashboardContext)}
                  style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: '4px 10px',
                    fontSize: 11,
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                    transition: 'all 0.2s',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="chat-input-row">
            <textarea
              ref={inputRef}
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about ISS or news..."
              id="chat-input"
              disabled={loading}
            />
            <button
              className="chat-send"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              id="chat-send-btn"
            >
              ➤
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        className="chatbot-fab"
        onClick={() => setOpen(o => !o)}
        id="chatbot-fab"
        title="Open AI Assistant"
      >
        {open ? '✕' : '🤖'}
      </button>
    </>
  );
}
