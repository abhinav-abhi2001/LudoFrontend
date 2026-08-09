import React from 'react';
import { ScrollText } from 'lucide-react';

export default function GameLogs({ logs = [] }) {
  return (
    <div className="flex flex-col h-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 overflow-hidden shadow-xl">
      <div className="flex items-center space-x-2 pb-3 mb-3 border-b border-slate-800">
        <ScrollText className="w-4 h-4 text-amber-400" />
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Game Feed</h4>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar text-xs">
        {logs.length === 0 ? (
          <p className="text-slate-500 text-center py-6 italic text-[11px]">Match events will appear here...</p>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="flex items-start space-x-2 text-slate-300 py-1 border-b border-slate-800/40 text-[11px]">
              <span className="text-[10px] text-slate-500 font-mono shrink-0">{log.time}</span>
              <span className="leading-snug">{log.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
