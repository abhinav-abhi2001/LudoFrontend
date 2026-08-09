import React, { useState } from 'react';
import { User, Sparkles, Trophy, Play } from 'lucide-react';

const AVATARS = [
  { id: 'avatar-1', icon: '👑', name: 'King' },
  { id: 'avatar-2', icon: '🦁', name: 'Lion' },
  { id: 'avatar-3', icon: '🐉', name: 'Dragon' },
  { id: 'avatar-4', icon: '⚡', name: 'Flash' },
  { id: 'avatar-5', icon: '🎯', name: 'Bullseye' },
  { id: 'avatar-6', icon: '🔥', name: 'Fire' }
];

export default function LoginModal({ onLogin, openLeaderboard }) {
  const [name, setName] = useState(localStorage.getItem('ludo_username') || '');
  const [avatar, setAvatar] = useState(localStorage.getItem('ludo_avatar') || 'avatar-1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to login');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), avatar })
      });
      const data = await response.json();

      if (data.success && data.user) {
        localStorage.setItem('ludo_username', data.user.name);
        localStorage.setItem('ludo_avatar', data.user.avatar);
        onLogin(data.user);
      } else {
        setError(data.error || 'Failed to login');
      }
    } catch (err) {
      console.warn('API error, proceeding with local user session:', err);
      // Fallback local save if server offline
      const user = {
        name: name.trim(),
        avatar,
        wins: 0,
        gamesPlayed: 0
      };
      localStorage.setItem('ludo_username', user.name);
      localStorage.setItem('ludo_avatar', user.avatar);
      onLogin(user);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md p-8 bg-slate-900/90 border border-amber-500/30 rounded-3xl shadow-2xl shadow-amber-500/10 text-white overflow-hidden">
        {/* Glow Header */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-3 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 font-black text-2xl shadow-lg shadow-amber-500/30 ring-4 ring-amber-400/20 animate-bounce">
            🎲
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
            LUDO KINGDOM
          </h1>
          <p className="text-xs text-amber-200/70 tracking-widest uppercase font-semibold mt-1">
            Ultimate 4-Player Board Game
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-[#1b253b] space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Enter Player Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex, Champion, Star"
                maxLength={18}
                className="w-full pl-12 pr-4 py-3 bg-slate-800/80 border border-slate-700 focus:border-amber-400 rounded-xl text-white font-medium outline-none transition duration-200 shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Choose Avatar
            </label>
            <div className="grid grid-cols-6 gap-2">
              {AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatar(av.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xl transition-all duration-200 ${
                    avatar === av.id
                      ? 'bg-amber-500/20 border-amber-400 scale-110 shadow-md shadow-amber-500/20'
                      : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-700/50 text-slate-400'
                  }`}
                >
                  <span>{av.icon}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2 rounded-lg text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 transition duration-200 flex items-center justify-center space-x-2 text-base disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>{loading ? 'Entering Arena...' : 'PLAY NOW'}</span>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Powered by MongoDB & React
          </span>
          <button
            type="button"
            onClick={openLeaderboard}
            className="flex items-center gap-1 text-amber-400 hover:underline font-semibold cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" /> Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}
