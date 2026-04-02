import { useState, useRef, useEffect } from 'react';
import { ChatBubbleLeftRightIcon, XMarkIcon, PaperAirplaneIcon, SparklesIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useChat } from '../../hooks/useAI';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useAuthStore } from '../../stores/authStore';
import { aiApi } from '../../api/ai';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_SUGGESTIONS = [
  'Find nearby stations',
  'Check slot availability',
  'Best time to charge?',
  'Route with charging stops',
];

export default function ChatWidget() {
  const { isAuthenticated } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('ev-chat-history');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [input, setInput] = useState('');
  const chat = useChat();
  const { location } = useGeolocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    try { localStorage.setItem('ev-chat-history', JSON.stringify(messages)); } catch {}
  }, [messages]);

  if (!isAuthenticated) return null;

  const handleSend = (text?: string) => {
    const userMsg = (text || input).trim();
    if (!userMsg) return;
    setMessages((m) => [...m, { role: 'user', content: userMsg }]);
    setInput('');
    chat.mutate(
      { message: userMsg, latitude: location?.latitude, longitude: location?.longitude },
      {
        onSuccess: (data) => {
          setMessages((m) => [...m, { role: 'assistant', content: data.message }]);
        },
        onError: () => {
          setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
        },
      }
    );
  };

  const handleClear = () => {
    aiApi.clearChatHistory();
    setMessages([]);
    localStorage.removeItem('ev-chat-history');
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 group"
        >
          <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-20" />
          <span className="relative flex items-center justify-center h-14 w-14 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/30 transition-transform duration-200 group-hover:scale-110">
            <SparklesIcon className="h-6 w-6" />
          </span>
        </button>
      )}

      {/* Chat Panel */}
      {open && (
        <div className="fixed bottom-6 right-6 w-[380px] h-[520px] rounded-2xl shadow-2xl shadow-black/20 border border-gray-200 flex flex-col z-50 overflow-hidden animate-fade-in-up bg-white">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-green-500 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center h-9 w-9 rounded-full bg-white/20 backdrop-blur-sm">
                <SparklesIcon className="h-5 w-5 text-white" />
              </span>
              <div>
                <h3 className="font-semibold text-white text-sm">EV Assistant</h3>
                <p className="text-emerald-100 text-xs">Powered by AI</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleClear} className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors" title="Clear chat">
                <TrashIcon className="h-4 w-4" />
              </button>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-gray-50/50">
            {messages.length === 0 && (
              <div className="pt-6 pb-2">
                <div className="text-center mb-5">
                  <span className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-emerald-100 mb-3">
                    <ChatBubbleLeftRightIcon className="h-6 w-6 text-emerald-600" />
                  </span>
                  <p className="text-sm text-gray-500">Hi! I can help you find stations, check availability, and plan routes.</p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {QUICK_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="px-3 py-1.5 text-xs font-medium rounded-full border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                {msg.role === 'assistant' && (
                  <span className="flex-shrink-0 h-7 w-7 rounded-full bg-emerald-100 flex items-center justify-center mr-2 mt-0.5">
                    <SparklesIcon className="h-3.5 w-3.5 text-emerald-600" />
                  </span>
                )}
                <div className={`max-w-[75%] px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white rounded-2xl rounded-br-md'
                    : 'bg-white text-gray-800 rounded-2xl rounded-bl-md shadow-sm border border-gray-100'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {chat.isPending && (
              <div className="flex justify-start animate-fade-in">
                <span className="flex-shrink-0 h-7 w-7 rounded-full bg-emerald-100 flex items-center justify-center mr-2 mt-0.5">
                  <SparklesIcon className="h-3.5 w-3.5 text-emerald-600" />
                </span>
                <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm border border-gray-100">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100 bg-white">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-colors placeholder:text-gray-400"
              />
              <button
                type="submit"
                disabled={!input.trim() || chat.isPending}
                className="flex items-center justify-center h-10 w-10 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 transition-colors"
              >
                <PaperAirplaneIcon className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
