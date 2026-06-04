import { useState, useRef, useEffect, useCallback } from 'react';
import { useStreamingChat } from '../../hooks/useStreamingChat';
import ChatBubble, { TypingIndicator } from './ChatBubble';

const SUGGESTIONS = [
  'What can I substitute for eggs?',
  'How do I make pasta from scratch?',
  'Tips for crispy roasted vegetables?',
  'What spices go with chicken?',
];

const WELCOME = "Hi! I'm ChefAI 👨‍🍳 Ask me anything about cooking — substitutions, techniques, recipes, or tips!";

const SparkleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2L9.09 9.09 2 12l7.09 2.91L12 22l2.91-7.09L22 12l-7.09-2.91L12 2z" />
  </svg>
);
const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);
const ChatIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const fabRef = useRef(null);

  const { messages, streaming, error, setError, sendMessage } = useStreamingChat(WELCOME);

  const WIDGET_ANIM_MS = 220; // matches widgetPop keyframe duration

  // Focus management: move focus into panel on open, back to FAB on close
  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), WIDGET_ANIM_MS);
    }
  }, [open]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Focus trap + Escape key handler
  const handlePanelKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      fabRef.current?.focus();
      return;
    }
    // Focus trap: keep Tab inside the panel
    if (e.key === 'Tab' && panelRef.current) {
      const focusable = panelRef.current.querySelectorAll(
        'button:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  }, []);

  const handleSend = (text) => {
    const content = text || input.trim();
    if (!content || streaming) return;
    setInput('');
    sendMessage(content, () => {
      if (!open) setUnread((n) => n + 1);
    });
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="ChefAI Cooking Assistant"
          onKeyDown={handlePanelKeyDown}
          className="animate-widget-pop bg-surface rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.18)] border border-border-color flex flex-col overflow-hidden"
          style={{
            width: 'min(380px, calc(100vw - 2rem))',
            height: 'min(520px, calc(100dvh - 6rem))',
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary-400 to-orange-400 flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white flex-shrink-0" aria-hidden="true">
              <SparkleIcon />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-sm leading-none">ChefAI</p>
              <p className="text-white/75 text-xs flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 inline-block" aria-hidden="true" />
                <span>AI Cooking Assistant · Online</span>
              </p>
            </div>
            <button
              onClick={() => { setOpen(false); fabRef.current?.focus(); }}
              aria-label="Close chat"
              className="text-white/80 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-background"
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
          >
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {streaming && messages.length > 0 && messages[messages.length - 1]?.role !== 'assistant' && (
              <TypingIndicator />
            )}
            {error && (
              <p className="text-center text-red-500 text-xs py-2" role="alert">{error}</p>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestion chips */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5 flex-shrink-0 bg-background">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  disabled={streaming}
                  className="chip bg-surface border border-border-color text-text-secondary text-xs hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all py-1.5 px-2.5"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="flex gap-2 items-end px-3 py-3 border-t border-border-color bg-surface flex-shrink-0">
            <label htmlFor="widget-chat-input" className="sr-only">Message ChefAI</label>
            <textarea
              id="widget-chat-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask me anything…"
              rows={1}
              disabled={streaming}
              aria-label="Message ChefAI"
              className="input-base resize-none py-2.5 text-sm leading-relaxed min-h-[40px] max-h-24"
              style={{ overflow: 'auto' }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || streaming}
              aria-label="Send message"
              className="btn-primary w-10 h-10 p-0 justify-center rounded-xl flex-shrink-0"
            >
              <SendIcon />
            </button>
          </div>
        </div>
      )}

      {/* FAB button */}
      <button
        ref={fabRef}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close ChefAI chat' : 'Open ChefAI Assistant'}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-primary-400 to-orange-400 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center animate-fab-pulse"
      >
        {open ? <CloseIcon /> : <ChatIcon />}
        {!open && unread > 0 && (
          <span
            aria-label={`${unread} unread message${unread > 1 ? 's' : ''}`}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center animate-fade-in"
          >
            {unread}
          </span>
        )}
      </button>
    </div>
  );
}
