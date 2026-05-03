import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, X, Send, Bot, Sparkles, User, Shield, BookOpen, PenTool } from 'lucide-react';

const Chatbot = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('researchhub_chat_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('researchhub_chat_history', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0 && user) {
      const welcomeMsg = {
        role: 'assistant',
        content: `Greetings, **${user.name}**. I am your **${user.role} Liaison AI**. I have synchronized with your clearance level. How can I assist your research objectives today?`
      };
      setMessages([welcomeMsg]);
    }
  }, [isOpen, user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const { data } = await api.post('/bot/chat', { 
        message: input,
        context: { role: user.role, name: user.name } 
      });
      const botMsg = { role: 'assistant', content: data.reply };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "System synchronization failure. Please verify your neural link and try again." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-8 right-8 z-[100] group">
      {/* Dynamic Glow Effect */}
      <div className={`absolute -inset-4 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-full blur-2xl transition-all duration-1000 ${isOpen ? 'opacity-100 scale-110' : 'opacity-0 scale-90'}`}></div>
      
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="relative flex items-center justify-center w-16 h-16 bg-slate-900 text-white rounded-3xl shadow-2xl shadow-indigo-200/50 hover:scale-110 hover:-translate-y-1 transition-all duration-300 border border-white/10 group"
        >
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full border-2 border-white animate-pulse"></div>
          <Bot className="w-8 h-8 group-hover:rotate-12 transition-transform" />
        </button>
      ) : (
        <div className="relative w-[400px] h-[600px] bg-white rounded-[40px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] border border-slate-100 flex flex-col overflow-hidden animate-fade-in-up">
          {/* Futuristic Header */}
          <div className="p-6 bg-slate-900 text-white flex items-center justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
            <div className="flex items-center gap-4 relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-black text-indigo-300 uppercase tracking-widest leading-none mb-1">Neural Liaison AI</p>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black uppercase tracking-tight">Active Protocol</h3>
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Node */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 custom-scrollbar">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
                }`}>
                  {msg.role === 'assistant' && (
                    <div className="mb-2 pb-2 border-b border-slate-50 flex items-center gap-2 opacity-50">
                       {user.role === 'Admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                       <span className="text-[10px] font-black uppercase tracking-widest">{user.role} Mode</span>
                    </div>
                  )}
                  <p className="font-medium whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white border border-slate-100 p-4 rounded-3xl flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* System Suggestions */}
          <div className="px-6 py-2 flex gap-2 overflow-x-auto custom-scrollbar no-scrollbar">
             {user.role === 'Researcher' && (
               <button onClick={() => setInput('How do I submit a revision?')} className="whitespace-nowrap px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all border border-indigo-100">
                 Revision Help
               </button>
             )}
             {user.role === 'Reviewer' && (
               <button onClick={() => setInput('Guide me through the review form.')} className="whitespace-nowrap px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all border border-emerald-100">
                 Review Guide
               </button>
             )}
             <button onClick={() => setInput('What is the status of my manuscripts?')} className="whitespace-nowrap px-4 py-2 bg-slate-50 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">
               Status Sync
             </button>
          </div>

          {/* Input Terminal */}
          <form onSubmit={handleSubmit} className="p-6 bg-white border-t border-slate-100">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Synchronize command..."
                className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-300 transition-all"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-2 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
