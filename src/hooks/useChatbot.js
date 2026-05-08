import { useState, useCallback, useEffect } from 'react';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MODEL = 'mistralai/Mistral-7B-Instruct-v0.2';
const STORAGE_KEY = 'iss_chat_history';
const MAX_MSGS = 30;

const SYSTEM_PROMPT = (context) => `You are an AI assistant for an ISS & News Dashboard. You ONLY answer using the dashboard data provided below. Do NOT use outside knowledge or guess. If the answer is not in the data, say "I don't have that information in the dashboard data."

DASHBOARD DATA:
${context}

Answer concisely and helpfully based ONLY on this data.`;

export default function useChatbot() {
  const [messages, setMessages] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [{
        role: 'bot',
        content: '👋 Hi! I\'m your ISS & News assistant. Ask me about the ISS location, speed, astronauts, or news headlines!'
      }];
    } catch { return []; }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MSGS)));
    } catch {}
  }, [messages]);

  const sendMessage = useCallback(async (text, dashboardContext) => {
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const systemCtx = SYSTEM_PROMPT(dashboardContext);
      const prompt = `<s>[INST] ${systemCtx}\n\nUser question: ${text} [/INST]`;

      const res = await fetch(
        `https://api-inference.huggingface.co/models/${MODEL}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: { max_new_tokens: 300, temperature: 0.3, return_full_text: false },
          }),
        }
      );

      const data = await res.json();
      let reply = '';

      if (Array.isArray(data) && data[0]?.generated_text) {
        reply = data[0].generated_text.trim();
      } else if (data.error) {
        reply = `Model error: ${data.error}`;
      } else {
        reply = 'Sorry, I could not get a response. Please try again.';
      }

      setMessages(prev => [...prev, { role: 'bot', content: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', content: 'Connection error. Please check your API key and try again.' }]);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearChat = useCallback(() => {
    const welcome = [{ role: 'bot', content: '👋 Chat cleared! Ask me about the ISS or news.' }];
    setMessages(welcome);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(welcome));
  }, []);

  return { messages, loading, sendMessage, clearChat };
}
