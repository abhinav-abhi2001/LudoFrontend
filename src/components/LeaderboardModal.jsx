import React, { useState, useEffect } from 'react';
import { Trophy, X, Medal, ShieldCheck } from 'lucide-react';

export default function LeaderboardModal({ onClose }) {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/leaderboard')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPlayers(data);
        }
      })
      .catch((err) => console.error('Leaderboard error:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-white">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h3 className="text-lg font-extrabold text-white">Global Leaderboard</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading MongoDB stats...</div>
        ) : players.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No records found yet. Play matches to climb rank!</div>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
            {players.map((p, idx) => (
              <div
                key={p._id || idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50"
              >
                <div className="flex items-center space-x-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                    idx === 0 ? 'bg-amber-400 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-950' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-700 text-slate-300'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400">
                      {p.gamesPlayed} Matches Played
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-extrabold text-amber-400">{p.points || 0} Points</div>
                  <div className="text-[10px] text-emerald-300">{p.wins} Wins</div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400 inline" /> {p.tokensCaptured || 0} Captures
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
