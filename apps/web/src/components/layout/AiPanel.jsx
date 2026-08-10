import React, { useState } from 'react';
import { X, Send, Bot, Sparkles } from 'lucide-react';

const AiPanel = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { id: 1, role: 'ai', text: 'Hello! I am your Journey Copilot. I can help you design campaigns, suggest audience segments, or explain campaign states. How can I assist you today?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setMessages([...messages, { id: Date.now(), role: 'user', text: input }]);
    setInput('');
    
    // Simulate AI response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'ai', 
        text: 'I understand you are looking to optimize this journey. I recommend adding an A/B test on the second day of the email sequence to improve engagement.' 
      }]);
    }, 1000);
  };

  return (
    <div 
      className={`fixed top-0 right-0 h-full w-full sm:w-96 glass-panel border-l border-[var(--glass-border)] z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <div className="px-4 py-4 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-card)]/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[image:var(--accent-gradient)] flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="font-semibold gradient-text">Copilot</h3>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-[var(--bg-card-hover)] rounded-full text-[var(--text-secondary)] transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
              msg.role === 'user' 
                ? 'bg-[image:var(--accent-gradient)] text-white shadow-md' 
                : 'bg-[var(--bg-card-hover)] text-[var(--text-primary)] border border-[var(--border-color)]'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-card)]/50">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Copilot..."
            className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] rounded-full pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all shadow-sm"
          />
          <button 
            type="submit"
            className="absolute right-1.5 top-1.5 w-9 h-9 flex items-center justify-center bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-full transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiPanel;
