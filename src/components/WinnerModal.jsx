import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { soundFX } from '../services/sound';
import { Trophy, Crown, RotateCcw, Home } from 'lucide-react';

export default function WinnerModal({ winners = [], onRestart, onHome }) {
  useEffect(() => {
    soundFX.playVictory();
    
    // Launch fireworks confetti
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 999 };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const winner = winners[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-lg animate-fade-in">
      <div className="relative w-full max-w-md p-8 bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl text-center text-white overflow-hidden">
        <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 shadow-xl shadow-amber-500/30 ring-4 ring-amber-400/30 animate-bounce">
          <Trophy className="w-10 h-10 fill-slate-950" />
        </div>

        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent mb-1">
          VICTORY!
        </h2>
        <p className="text-xs text-amber-200/80 font-semibold tracking-wider uppercase mb-6">
          {winner?.name || 'Player'} Won the Match!
        </p>

        {/* Podium List */}
        <div className="space-y-2 mb-6 text-left">
          {winners.map((w, idx) => {
            const ranks = ['1st Place 🏆', '2nd Place 🥈', '3rd Place 🥉', '4th Place 🎖️'];
            const rankColors = ['border-amber-400/60 bg-amber-500/10 text-amber-300', 'border-slate-400/60 bg-slate-500/10 text-slate-300', 'border-amber-700/60 bg-amber-800/10 text-amber-600', 'border-slate-700/60 bg-slate-800/10 text-slate-400'];
            return (
              <div
                key={w.id || idx}
                className={`flex items-center justify-between p-3 rounded-xl border ${rankColors[idx] || rankColors[3]}`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-sm">{ranks[idx]}</span>
                  <span className="font-bold text-white text-sm">{w.name}</span>
                </div>
                <span className="text-xs uppercase font-extrabold px-2 py-0.5 rounded bg-slate-950/60">
                  {w.color}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold rounded-xl shadow-lg transition hover:brightness-110 flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> PLAY AGAIN
          </button>
          <button
            onClick={onHome}
            className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" /> MENU
          </button>
        </div>
      </div>
    </div>
  );
}
