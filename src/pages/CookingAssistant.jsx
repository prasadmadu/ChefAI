import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStreamingChat } from '../hooks/useStreamingChat';
import ChatBubble, { TypingIndicator } from '../components/ui/ChatBubble';
import Breadcrumb from '../components/ui/Breadcrumb';

const SUGGESTIONS = [
  'What can I substitute for eggs in baking?',
  'How do I make pasta sauce from scratch?',
  'What spices go well with chicken?',
  'How can I make this dish vegetarian?',
  "What's the difference between sautéing and stir-frying?",
  'How do I know when oil is hot enough?',
];

const SparkleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2L9.09 9.09 2 12l7.09 2.91L12 22l2.91-7.09L22 12l-7.09-2.91L12 2z" />
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

export default function CookingAssistant() {
  const location = useLocation();
  const recipeContext = location.state?.recipeContext;

  const welcomeMessage = recipeContext
    ? `Hi! I see you're looking for help with **${recipeContext}**. What would you like to know? I can help with substitutions, techniques, modifications, and more!`
    : "Hi! I'm ChefAI, your personal cooking assistant. Ask me anything about cooking — substitutions, techniques, recipes, nutritional info, or anything else culinary!";

  const { messages, streaming, error, setError, sendMessage } = useStreamingChat(welcomeMessage);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)]">
      {/* Breadcrumb */}
      <div className="flex-shrink-0 px-4 sm:px-6 pt-4 max-w-3xl mx-auto w-full">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'AI Chef' }]} />
      </div>
      {/* Header */}
      <div className="flex-shrink-0 border-b border-border-color bg-surface px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-orange-400 flex items-center justify-center text-white shadow-sm">
            <SparkleIcon />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">ChefAI Assistant</h2>
            <p className="text-xs text-text-muted flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" aria-hidden="true" />
              Online · Powered by Gemini AI
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6" role="log" aria-live="polite" aria-label="Chat messages">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          {streaming && messages[messages.length - 1]?.role !== 'assistant' && (
            <TypingIndicator />
          )}
          {error && (
            <div className="text-center" role="alert">
              <p className="text-red-500 text-sm">{error}</p>
              <button onClick={() => setError(null)} className="text-xs text-text-muted mt-1 hover:underline">
                Dismiss
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Suggestion chips */}
      {messages.length <= 1 && (
        <div className="flex-shrink-0 px-4 sm:px-6 pb-2">
          <div className="max-w-3xl mx-auto flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                disabled={streaming}
                className="chip bg-muted border border-border-color text-text-secondary text-xs hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all py-2 px-3"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex-shrink-0 border-t border-border-color bg-surface px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto flex gap-3 items-end">
          <label htmlFor="assistant-input" className="sr-only">Message ChefAI</label>
          <textarea
            id="assistant-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
            }}
            placeholder="Ask me anything about cooking..."
            rows={1}
            className="input-base resize-none py-3 leading-relaxed min-h-[48px] max-h-32"
            style={{ overflow: 'auto' }}
            disabled={streaming}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming}
            aria-label="Send message"
            className="btn-primary flex-shrink-0 w-12 h-12 p-0 justify-center rounded-xl"
          >
            <SendIcon />
          </button>
        </div>
        <p className="text-center text-xs text-text-muted mt-2 max-w-3xl mx-auto">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
