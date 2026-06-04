import { useState, useEffect, useRef } from 'react';

export const useVoiceSearch = () => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    setSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join('');
      setTranscript(text);
      setError(null);
    };

    recognition.onend = () => setListening(false);

    recognition.onerror = (e) => {
      setListening(false);
      // Map browser error codes to user-friendly messages
      const messages = {
        'not-allowed': 'Microphone access denied. Please allow it in browser settings.',
        'no-speech': 'No speech detected. Try again.',
        'network': 'Network error during voice recognition.',
        'audio-capture': 'No microphone found.',
      };
      setError(messages[e.error] || `Voice error: ${e.error}`);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.abort();
      setListening(false);
    };
  }, []);

  const start = () => {
    if (!recognitionRef.current || listening) return;
    setTranscript('');
    setError(null);
    setListening(true);
    recognitionRef.current.start();
  };

  const stop = () => {
    if (!recognitionRef.current || !listening) return;
    recognitionRef.current.stop();
    setListening(false);
  };

  return { listening, transcript, supported, error, start, stop };
};
