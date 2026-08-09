import React, { useState } from 'react';
import { Users, Globe, Bot, ArrowLeft, PlusCircle, LogIn, Crown, Play } from 'lucide-react';

export default function ModeSelectModal({ currentUser, onSelectMode, onBackToLogin }) {
  const [tab, setTab] = useState('menu'); // 'menu', 'local', 'online_host', 'online_join'
  const [roomCode, setRoomCode] = useState('');
  const [localPlayers, setLocalPlayers] = useState([
    currentUser?.name || 'Player 1 (Red)',
    'Friend 2 (Green)',
    'Friend 3 (Yellow)',
    'Friend 4 (Blue)'
  ]);

  const handleStartLocal = () => {
    onSelectMode({
      mode: 'local',
      players: localPlayers.map((name, idx) => ({
        name: name.trim() || `Player ${idx + 1}`,
        color: ['red', 'green', 'yellow', 'blue'][idx],
        isAI: false
      }))
    });
  };

  const handleCreateOnlineRoom = () => {
    onSelectMode({ mode: 'online_create', playerName: currentUser?.name, avatar: currentUser?.avatar });
  };

  const handleJoinOnlineRoom = () => {
    if (!roomCode.trim()) return;
    onSelectMode({ mode: 'online_join', roomCode: roomCode.trim().toUpperCase(), playerName: currentUser?.name, avatar: currentUser?.avatar });
  };

  const handleStartVsAI = () => {
    onSelectMode({ mode: 'ai', playerName: currentUser?.name, avatar: currentUser?.avatar });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg p-8 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl text-white overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-xl">
              👑
            </div>
            <div>
              <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Welcome Back</div>
              <h2 className="text-xl font-bold text-white">{currentUser?.name || 'Player'}</h2>
            </div>
          </div>
          <button
            onClick={onBackToLogin}
            className="p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800/50 hover:bg-slate-800 transition text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Change Profile
          </button>
        </div>

        {tab === 'menu' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest text-center mb-2">
              Select Game Mode
            </h3>

            {/* Pass & Play (4 Friends Local) */}
            <button
              onClick={() => setTab('local')}
              className="w-full p-5 bg-slate-800/80 hover:bg-slate-800 border border-amber-500/30 hover:border-amber-400 rounded-2xl transition duration-200 text-left flex items-center justify-between group cursor-pointer shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl group-hover:scale-110 transition">
                  <Users className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white group-hover:text-amber-400 transition">
                    Pass & Play (4 Friends)
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Play with 4 friends on the same device screen
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/30">
                4 Players
              </span>
            </button>

            {/* Online Multiplayer (Rooms) */}
            <button
              onClick={() => setTab('online_menu')}
              className="w-full p-5 bg-slate-800/80 hover:bg-slate-800 border border-indigo-500/30 hover:border-indigo-400 rounded-2xl transition duration-200 text-left flex items-center justify-between group cursor-pointer shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl group-hover:scale-110 transition">
                  <Globe className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white group-hover:text-indigo-400 transition">
                    Online Friends Room
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Create or Join a private room with 4 online friends
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                Live Sync
              </span>
            </button>

            {/* Play vs AI */}
            <button
              onClick={handleStartVsAI}
              className="w-full p-5 bg-slate-800/80 hover:bg-slate-800 border border-emerald-500/30 hover:border-emerald-400 rounded-2xl transition duration-200 text-left flex items-center justify-between group cursor-pointer shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl group-hover:scale-110 transition">
                  <Bot className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white group-hover:text-emerald-400 transition">
                    Play vs Computer (AI)
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Single player match against 3 smart AI bots
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30">
                Solo Practice
              </span>
            </button>
          </div>
        )}

        {/* Local 4 Players Name Config */}
        {tab === 'local' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <Users className="w-5 h-5" /> Customize 4 Players
              </h3>
              <button
                onClick={() => setTab('menu')}
                className="text-xs text-slate-400 hover:text-white"
              >
                Back
              </button>
            </div>

            <div className="space-y-3">
              {['red', 'green', 'yellow', 'blue'].map((color, idx) => {
                const colorBorders = {
                  red: 'border-red-500/50 text-red-400 bg-red-500/10',
                  green: 'border-green-500/50 text-green-400 bg-green-500/10',
                  yellow: 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10',
                  blue: 'border-blue-500/50 text-blue-400 bg-blue-500/10'
                };
                return (
                  <div key={color} className="flex items-center space-x-3">
                    <span className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs uppercase ${colorBorders[color]}`}>
                      P{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={localPlayers[idx]}
                      onChange={(e) => {
                        const updated = [...localPlayers];
                        updated[idx] = e.target.value;
                        setLocalPlayers(updated);
                      }}
                      placeholder={`Player ${idx + 1} Name`}
                      maxLength={16}
                      className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-700 focus:border-amber-400 rounded-xl text-white text-sm outline-none"
                    />
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleStartLocal}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-yellow-400 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950" /> START 4-PLAYER GAME
            </button>
          </div>
        )}

        {/* Online Sub-menu */}
        {tab === 'online_menu' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-indigo-400 flex items-center gap-2">
                <Globe className="w-5 h-5" /> Online Rooms
              </h3>
              <button onClick={() => setTab('menu')} className="text-xs text-slate-400 hover:text-white">
                Back
              </button>
            </div>

            <button
              onClick={handleCreateOnlineRoom}
              className="w-full p-4 bg-slate-800 hover:bg-slate-700/80 border border-indigo-500/40 rounded-xl text-left flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <PlusCircle className="w-6 h-6 text-indigo-400" />
                <div>
                  <div className="font-bold text-white">Create Private Room</div>
                  <div className="text-xs text-slate-400">Generate code and invite up to 3 friends</div>
                </div>
              </div>
            </button>

            <div className="p-4 bg-slate-800 border border-slate-700 rounded-xl space-y-3">
              <div className="flex items-center gap-3">
                <LogIn className="w-6 h-6 text-amber-400" />
                <div className="font-bold text-white">Join Existing Room</div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="Enter Code e.g. LUDO-1234"
                  className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl text-white font-mono uppercase text-sm outline-none"
                />
                <button
                  onClick={handleJoinOnlineRoom}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition cursor-pointer text-sm"
                >
                  Join
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
