import { useState } from 'react';
import { streamCookingAssistant } from '../services/claudeService';

const WELCOME_ID = 'welcome';

export const useStreamingChat = (welcomeMessage) => {
  const [messages, setMessages] = useState([
    { id: WELCOME_ID, role: 'assistant', content: welcomeMessage },
  ]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (text, onDoneCallback) => {
    const content = typeof text === 'string' ? text.trim() : '';
    if (!content || streaming) return;
    setError(null);

    const userMsg = { id: crypto.randomUUID(), role: 'user', content };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);

    // Build history excluding the static welcome message
    const history = [...messages.filter((m) => m.id !== WELCOME_ID), userMsg];
    const streamId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      { id: streamId, role: 'assistant', content: '', streaming: true },
    ]);

    try {
      await streamCookingAssistant(
        history,
        (chunk) => {
          setMessages((prev) =>
            prev.map((m) => m.id === streamId ? { ...m, content: m.content + chunk } : m)
          );
        },
        (fullText) => {
          setMessages((prev) =>
            prev.map((m) => m.id === streamId ? { ...m, streaming: false } : m)
          );
          setStreaming(false);
          try { onDoneCallback?.(fullText); } catch (e) { console.error('[useStreamingChat]', e); }
        }
      );
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== streamId));
      setError(err.message);
      setStreaming(false);
    }
  };

  return { messages, streaming, error, setError, sendMessage };
};
