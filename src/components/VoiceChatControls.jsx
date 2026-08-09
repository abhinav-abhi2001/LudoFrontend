import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Radio } from 'lucide-react';
import { voiceChat } from '../services/voiceChat';

export default function VoiceChatControls({ roomCode, isOnline }) {
  const [micActive, setMicActive] = useState(false); // false = Muted
  const [isDeafened, setIsDeafened] = useState(false);
  const [connected, setConnected] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOnline) return null;

  const handleToggleMic = async () => {
    if (!connected) {
      // Connect voice chat
      const res = await voiceChat.joinVoice(roomCode);
      if (res.success) {
        setConnected(true);
        const isMuted = voiceChat.toggleMic();
        setMicActive(!isMuted);
      } else {
        setErrorMsg(res.error || 'Failed to connect microphone');
        setTimeout(() => setErrorMsg(''), 4000);
      }
    } else {
      const isMuted = voiceChat.toggleMic();
      setMicActive(!isMuted);
    }
  };

  const handleToggleDeafen = () => {
    const deafened = voiceChat.toggleDeafen();
    setIsDeafened(deafened);
  };

  return (
    <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-2 px-3 rounded-2xl shadow-lg">
      <div className="flex items-center space-x-2 border-r border-slate-800 pr-3">
        <Radio className={`w-4 h-4 ${micActive ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
        <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider hidden sm:inline">
          Voice Chat
        </span>
      </div>

      {/* Mic On/Off Button */}
      <button
        onClick={handleToggleMic}
        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition duration-200 cursor-pointer ${
          micActive
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-md shadow-emerald-500/10'
            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20'
        }`}
        title={micActive ? 'Click to Mute Mic' : 'Click to Turn On Mic'}
      >
        {micActive ? <Mic className="w-4 h-4 text-emerald-400" /> : <MicOff className="w-4 h-4 text-rose-400" />}
        <span>{micActive ? 'Mic ON' : 'Mic OFF'}</span>
      </button>

      {/* Speaker Deafen Toggle */}
      <button
        onClick={handleToggleDeafen}
        className={`p-1.5 rounded-xl border transition cursor-pointer ${
          isDeafened
            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
        }`}
        title={isDeafened ? 'Sound Muted (Click to Unmute)' : 'Sound On (Click to Deafen)'}
      >
        {isDeafened ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-slate-300" />}
      </button>

      {errorMsg && (
        <span className="text-[10px] text-rose-400 bg-rose-500/10 px-2 py-1 rounded">
          {errorMsg}
        </span>
      )}
    </div>
  );
}
