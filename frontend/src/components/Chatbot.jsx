import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Maximize2, Minimize2 } from 'lucide-react';
import api from '../api/axios';

const QUICK_REPLIES = [
  { label: '🏢 List Companies', msg: 'List all companies' },
  { label: '💼 Open Jobs', msg: 'Show me open placements' },
  { label: '🎓 Internships', msg: 'Show me internships' },
  { label: '📄 Resume Tips', msg: 'How to write a good resume?' },
  { label: '🎯 Interview Prep', msg: 'Interview preparation tips' },
  { label: '📊 CGPA Info', msg: 'What CGPA is required?' },
  { label: '🛠️ Skills to Learn', msg: 'What skills should I learn?' },
  { label: '🌟 What is PPO?', msg: 'What is PPO?' },
];

// Render message text with markdown-like formatting
function MessageContent({ text }) {
  if (!text) return null;
  
  const lines = text.split('\n');
  
  return (
    <div className="space-y-1">
      {lines.map((line, lineIdx) => {
        // Process bold (**text**) within a line
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        const rendered = parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
          }
          // Italic (*text*)
          const italicParts = part.split(/(\*[^*]+\*)/g);
          if (italicParts.length > 1) {
            return italicParts.map((p, j) =>
              p.startsWith('*') && p.endsWith('*') && p.length > 2
                ? <em key={j} className="text-gray-300 italic">{p.slice(1, -1)}</em>
                : <span key={j}>{p}</span>
            );
          }
          return <span key={i}>{part}</span>;
        });

        // Table row detection
        if (line.startsWith('|') && line.endsWith('|')) {
          const cells = line.split('|').filter(c => c.trim());
          const isSeparator = cells.every(c => /^[-:\s]+$/.test(c));
          if (isSeparator) return null;
          return (
            <div key={lineIdx} className="flex gap-2 text-xs border-b border-gray-700 pb-1">
              {cells.map((cell, ci) => (
                <span key={ci} className="flex-1 text-gray-300">{cell.trim()}</span>
              ))}
            </div>
          );
        }

        // Empty line
        if (!line.trim()) return <div key={lineIdx} className="h-1" />;

        return <p key={lineIdx} className="leading-relaxed">{rendered}</p>;
      })}
    </div>
  );
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "👋 Hi! I'm your **Placement Assistant**.\n\nI can answer detailed questions about:\n• 🏢 Companies & open jobs\n• 📄 Resume & interview tips\n• 📊 CGPA requirements\n• 🛠️ Skills to learn\n• 📝 Application process\n\nTry one of the quick options below, or type your question!", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessageText = async (text) => {
    const userMsg = text.trim();
    if (!userMsg) return;
    setMessages(prev => [...prev, { id: Date.now(), text: userMsg, sender: 'user' }]);
    setInput('');
    setLoading(true);
    setShowQuickReplies(false);
    try {
      const res = await api.post('/chat', { message: userMsg });
      setMessages(prev => [...prev, { id: Date.now() + 1, text: res.data.reply, sender: 'bot' }]);
    } catch {
      setMessages(prev => [...prev, { id: Date.now() + 1, text: "⚠️ Sorry, I'm having trouble connecting. Please try again shortly.", sender: 'bot' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => { e.preventDefault(); sendMessageText(input); };

  const chatWidth = isExpanded ? 'w-[480px]' : 'w-80 sm:w-96';
  const chatHeight = isExpanded ? 'max-h-[600px] min-h-[500px]' : 'max-h-[480px] min-h-80';

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all z-50 group"
          title="Open Placement Assistant"
        >
          <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-900 animate-pulse" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed bottom-6 right-6 ${chatWidth} bg-gray-900 border border-gray-700/60 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-slide-up transition-all duration-300`}>
          
          {/* Header */}
          <div className="bg-gradient-to-r from-violet-700 to-cyan-700 p-3.5 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Placement Assistant</h3>
                <p className="text-white/70 text-[10px] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" /> Online — Ask me anything!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setIsExpanded(!isExpanded)} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors" title={isExpanded ? 'Shrink' : 'Expand'}>
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className={`flex-1 p-4 overflow-y-auto ${chatHeight} space-y-4 bg-gray-950/60 scrollbar-thin`}>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-2 max-w-[90%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${msg.sender === 'user' ? 'bg-violet-600' : 'bg-gray-800 border border-gray-600'}`}>
                    {msg.sender === 'user' ? <User className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <div className={`p-3 rounded-2xl text-xs ${msg.sender === 'user' ? 'bg-violet-600 text-white rounded-tr-none' : 'bg-gray-800/90 text-gray-200 border border-gray-700/60 rounded-tl-none'} leading-relaxed`}>
                    <MessageContent text={msg.text} />
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="flex gap-2 items-start">
                  <div className="w-7 h-7 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="p-3 rounded-2xl bg-gray-800/90 border border-gray-700/60 rounded-tl-none flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              </div>
            )}

            {/* Quick Replies */}
            {showQuickReplies && !loading && (
              <div className="space-y-2 mt-2">
                <p className="text-[10px] text-gray-500 text-center">Quick Questions</p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr.msg}
                      onClick={() => sendMessageText(qr.msg)}
                      className="text-[10px] px-2.5 py-1.5 bg-gray-800 border border-gray-600 text-gray-300 rounded-full hover:bg-violet-900/50 hover:border-violet-500 hover:text-violet-300 transition-all"
                    >
                      {qr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 border-t border-gray-700/60 bg-gray-900 flex-shrink-0">
            {!showQuickReplies && (
              <button onClick={() => setShowQuickReplies(true)} className="text-[10px] text-violet-400 hover:text-violet-300 mb-2 w-full text-center transition-colors">
                ✨ Show quick options
              </button>
            )}
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about placements..."
                className="flex-1 bg-gray-950 border border-gray-700 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-violet-500 transition-colors placeholder-gray-600"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white p-2 rounded-xl hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
