import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';

// Groq — free AI API, no credit card required
// Get your free API key at: https://console.groq.com
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function askGroq(systemPrompt: string, userMessage: string): Promise<string> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 300,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "I couldn't generate a response.";
}

export default function ChatWidget() {
  const { data } = useApp();
  const userName = data.profile.name || 'there';
  const userGoal = data.profile.aiGoalText || 'improve your life';

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    {
      role: 'ai',
      text: `Hey ${userName}! 👋 I'm your LifeTwin AI. I know your goal is to "${userGoal}" — let's make it happen. Ask me anything about your health or finances!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  const systemPrompt = `You are LifeTwin AI, a friendly and highly intelligent personal financial and health advisor.
User's name: ${userName}
User's goal: ${userGoal}
Monthly income: ₹${data.profile.income || 0}
Weight: ${data.profile.weight || 0}kg, Height: ${data.profile.height || 0}cm
Total expenses this month: ₹${data.expenses?.reduce((s: number, e: any) => s + e.amount, 0) || 0}
Investments: ${data.investments?.length || 0} active investments.

Instructions:
- Be warm, encouraging, specific, and data-driven using the user's actual numbers above.
- Keep each response to 2-4 short sentences.
- Do NOT use markdown asterisks or bold. Just plain text.
- Always end with a small actionable tip or question to keep engagement.`;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setIsLoading(true);

    if (!GROQ_API_KEY) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'ai',
          text: `To enable live AI, add your free Groq API key to the .env file as VITE_GROQ_API_KEY. Get it free at console.groq.com — no credit card needed!`,
        }]);
        setIsLoading(false);
      }, 800);
      return;
    }

    try {
      const reply = await askGroq(systemPrompt, text);
      setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        role: 'ai',
        text: `Hmm, ran into an issue: ${err.message}. Please try again in a moment.`,
      }]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 lg:bottom-10 right-6 lg:right-10 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-[0_0_24px_hsl(var(--primary)/0.5)] hover:scale-110 active:scale-95 transition-transform z-50"
          >
            <MessageSquare size={22} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', damping: 22, stiffness: 280 }}
            className="fixed bottom-6 lg:bottom-10 right-6 lg:right-10 w-[92vw] sm:w-[400px] h-[560px] flex flex-col rounded-3xl overflow-hidden z-[60] shadow-2xl border border-white/10"
            style={{ background: '#0c0c10' }}
          >
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-white/5" style={{ background: '#16161d' }}>
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
                  <Sparkles size={18} />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#16161d]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-none">LifeTwin AI</p>
                  <p className="text-[10px] text-emerald-400 font-semibold tracking-widest uppercase mt-0.5">
                    {GROQ_API_KEY ? 'Powered by Llama 3' : 'Setup Required'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-white rounded-br-md'
                      : 'bg-[#1e1e28] border border-white/5 text-slate-200 rounded-bl-md'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-2xl rounded-bl-md bg-[#1e1e28] border border-white/5 text-slate-400 text-sm">
                    <Loader2 size={13} className="animate-spin text-primary" />
                    <span>Thinking…</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-3 pb-3 pt-2 border-t border-white/5" style={{ background: '#0c0c10' }}>
              <form onSubmit={send} className="relative flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Ask about your health or finances…"
                  disabled={isLoading}
                  className="w-full bg-[#1e1e28] border border-white/10 rounded-full pl-5 pr-14 py-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-primary/50 transition-colors disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white hover:bg-primary/80 disabled:opacity-40 transition-all"
                >
                  <Send size={14} className="ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
