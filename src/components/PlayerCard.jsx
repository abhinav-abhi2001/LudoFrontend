import React from 'react';
import Dice3D from './Dice3D';
import { Crown, Mic, MicOff, Bot } from 'lucide-react';

export default function PlayerCard({ player, isTurn, canPlay = true, diceValue, hasRolled, isRolling, onRollDice }) {
  if (!player) return null;

  const colorThemes = {
    red: 'border-red-500/40 bg-slate-900/90 text-red-400 shadow-red-500/10',
    green: 'border-green-500/40 bg-slate-900/90 text-green-400 shadow-green-500/10',
    yellow: 'border-yellow-500/40 bg-slate-900/90 text-yellow-400 shadow-yellow-500/10',
    blue: 'border-blue-500/40 bg-slate-900/90 text-blue-400 shadow-blue-500/10'
  };

  const badgeBgs = {
    red: 'bg-red-500 text-white',
    green: 'bg-green-500 text-white',
    yellow: 'bg-yellow-500 text-slate-950',
    blue: 'bg-blue-500 text-white'
  };

  return (
    <div
      className={`relative p-4 rounded-2xl border transition-all duration-300 ${colorThemes[player.color]} ${
        isTurn ? 'ring-4 ring-amber-400/80 scale-105 shadow-xl z-20' : 'opacity-85 scale-100'
      } ${player.isSpeaking ? 'ring-4 ring-emerald-400 shadow-emerald-500/30' : ''}`}
    >
      {/* Active Turn Indicator Banner */}
      {isTurn && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[10px] font-black uppercase tracking-wider rounded-full shadow-md animate-pulse">
          {canPlay ? 'YOUR TURN' : `${player.name}'S TURN`}
        </div>
      )}

      {/* Speaking Active Indicator Banner */}
      {player.isSpeaking && (
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-emerald-500 text-slate-950 text-[9px] font-black uppercase tracking-wider rounded-full shadow-md flex items-center gap-1 animate-bounce">
          <Mic className="w-3 h-3 text-slate-950" /> SPEAKING...
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        {/* Player Avatar & Info */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className={`w-10 h-10 rounded-xl font-bold flex items-center justify-center text-lg shadow-md ${badgeBgs[player.color]}`}>
              {player.isAI ? '🤖' : (player.color === 'red' ? '👑' : player.color === 'green' ? '🦁' : player.color === 'yellow' ? '🐉' : '⚡')}
            </div>
            {player.isFinished && (
              <span className="absolute -bottom-1 -right-1 p-0.5 bg-amber-400 text-slate-950 rounded-full">
                <Crown className="w-3 h-3 fill-slate-950" />
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-sm text-white max-w-[100px] truncate">
                {player.name}
              </h3>
              {player.isAI ? (
                <Bot className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <span title={player.isMuted ? 'Mic Muted' : 'Mic Active'}>
                  {player.isMuted ? (
                    <MicOff className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  )}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-2 mt-0.5">
              <span>Tokens Home:</span>
              <span className="text-amber-400 font-extrabold">{player.tokensHome}/4</span>
            </div>
          </div>
        </div>

        {/* Dice Roller Controls inside Player Card */}
        <div className="flex items-center space-x-2">
          {isTurn ? (
            <div className="flex flex-col items-center">
              <Dice3D
                value={diceValue || 1}
                isRolling={isRolling}
                disabled={hasRolled || !canPlay}
                onClick={onRollDice}
                color={player.color}
              />
              <span className="text-[9px] font-bold uppercase text-amber-400 mt-1">
                {hasRolled ? `Rolled ${diceValue}` : canPlay ? 'Tap Dice' : 'Waiting'}
              </span>
              <span className="mt-0.5 rounded-full bg-slate-950/60 px-2 py-0.5 text-[10px] font-black text-white">
                {diceValue ? `DICE ${diceValue}` : 'DICE —'}
              </span>
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-500 font-mono text-sm font-bold">
              -
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
