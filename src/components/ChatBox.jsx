import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Smile } from 'lucide-react';

const QUICK_EMOJIS = ['🎲', '👑', '🔥', '😂', '😭', '🎯', '👏', '⚡'];

export default function ChatBox({ messages = [], onSendMessage, playerName }) {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
  };

  const handleSendEmoji = (emoji) => {
    onSendMessage(emoji);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 overflow-hidden shadow-xl glass-card">
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <h4 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider">Room Chat</h4>
        </div>
        <button
          onClick={() => setShowEmojis(!showEmojis)}
          className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
        >
          <Smile className="w-3.5 h-3.5" /> Quick Emojis
        </button>
      </div>

      {/* Quick Emoji Bar */}
      {showEmojis && (
        <div className="flex items-center justify-between gap-1 p-2 mb-2 bg-slate-800/80 rounded-xl border border-slate-700/60 animate-fade-in">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleSendEmoji(emoji)}
              className="text-lg hover:scale-125 transition duration-150 cursor-pointer p-1"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar text-xs">
        {messages.length === 0 ? (
          <p className="text-slate-500 text-center py-6 italic text-[11px]">No messages yet. Say hi or react with emojis!</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex flex-col space-y-0.5 animate-fade-in">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                <span className={msg.sender === playerName ? 'text-amber-400 font-bold' : 'text-indigo-400 font-bold'}>
                  {msg.sender}
                </span>
                <span className="text-[9px] opacity-70">{msg.time}</span>
              </div>
              <p className="bg-slate-800/80 p-2 rounded-xl text-slate-200 break-words font-normal border border-slate-700/50 shadow-sm">
                {msg.text}
              </p>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-2.5 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 focus:border-indigo-400 rounded-xl text-white text-xs outline-none transition"
        />
        <button
          type="submit"
          className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition cursor-pointer shadow-md shadow-indigo-600/30"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

