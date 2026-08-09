import React, { useState } from 'react';
import { Copy, Check, QrCode, X, Share2, Users, Sparkles } from 'lucide-react';

export default function InviteModal({ roomCode, onClose }) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const inviteLink = `${window.location.origin}?room=${roomCode}`;
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(inviteLink)}&size=200x200&color=f59e0b&bgboundary=0`;

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md p-6 bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl text-white overflow-hidden glass-card">
        {/* Glow Effects */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Invite Online Friends</h3>
              <p className="text-[11px] text-slate-400">Play live 4-player Ludo over the internet</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Room Code Card */}
        <div className="p-4 mb-4 bg-slate-950/70 border border-slate-800 rounded-2xl flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Room Code</div>
            <div className="text-2xl font-mono font-black text-amber-400 tracking-widest">{roomCode}</div>
          </div>
          <button
            onClick={copyCode}
            className="px-3 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            {copiedCode ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Code
              </>
            )}
          </button>
        </div>

        {/* Invite Link */}
        <div className="space-y-2 mb-5">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
            1-Click Direct Join Link
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={inviteLink}
              className="flex-1 px-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 truncate"
            />
            <button
              onClick={copyLink}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex flex-col items-center justify-center text-center space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold uppercase tracking-wider">
            <QrCode className="w-4 h-4" /> Mobile Camera Scan
          </div>
          <div className="p-2 bg-white rounded-xl shadow-lg">
            <img src={qrApiUrl} alt={`QR Code for Room ${roomCode}`} className="w-36 h-36 rounded-lg" />
          </div>
          <p className="text-[11px] text-slate-400">
            Scan with smartphone camera to open and join game instantly!
          </p>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
          >
            Done / Return to Game
          </button>
        </div>
      </div>
    </div>
  );
}
