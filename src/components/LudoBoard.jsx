import React from 'react';
import { Star, Shield, ArrowRight, ArrowDown, ArrowLeft, ArrowUp, Crown } from 'lucide-react';
import { getPawnCoordinates, SAFE_TRACK_INDICES, COLOR_START_INDICES } from '../utils/ludoBoardUtils';
import './LudoBoard.css';

export default function LudoBoard({ gameState, validMoves = [], onSelectPawn, homeCelebration = false, movementPulse = null, reaction = '' }) {
  if (!gameState) return null;

  const { players, turnIndex, diceValue, hasRolled } = gameState;
  const currentPlayer = players[turnIndex];
  const playersByColor = [0, 1, 2, 3].map((colorIndex) =>
    players.find((player) => player.colorIndex === colorIndex)
  );

  // Group pawns by location (grid r, c string key) to handle stacking
  const pawnGridMap = new Map();

  players.forEach((player) => {
    player.pawns.forEach((pawn) => {
      const coords = getPawnCoordinates(player.colorIndex, pawn.pos, pawn.id);
      const key = `${coords.r}_${coords.c}`;
      if (!pawnGridMap.has(key)) {
        pawnGridMap.set(key, []);
      }
      pawnGridMap.get(key).push({
        pawnId: pawn.id,
        pos: pawn.pos,
        player,
        colorIndex: player.colorIndex,
        color: player.color
      });
    });
  });

  // Calculate valid move tiles for highlighting
  const validMoveTilesMap = new Set();
  if (currentPlayer && validMoves.length > 0 && diceValue) {
    validMoves.forEach(pid => {
      const pawn = currentPlayer.pawns.find(p => p.id === pid);
      if (pawn) {
        let targetPos = pawn.pos === -1 ? 0 : pawn.pos + diceValue;
        const coords = getPawnCoordinates(currentPlayer.colorIndex, targetPos, pawn.id);
        validMoveTilesMap.add(`${coords.r}_${coords.c}`);
      }
    });
  }

  // Render individual cell at grid row r, col c
  const renderCell = (r, c) => {
    // 1. Quadrants (Yards)
    if (r < 6 && c < 6) return null; // Red Yard (Rendered as overlay container)
    if (r < 6 && c > 8) return null; // Green Yard
    if (r > 8 && c > 8) return null; // Yellow Yard
    if (r > 8 && c < 6) return null; // Blue Yard
    if (r >= 6 && r <= 8 && c >= 6 && c <= 8) return null; // Center Home Area

    // Cell Key
    const cellKey = `${r}_${c}`;
    const isHighlighted = validMoveTilesMap.has(cellKey);
    const moveTileClass = isHighlighted
      ? ({ red: 'move-tile-red', green: 'move-tile-green', yellow: 'move-tile-yellow', blue: 'move-tile-blue' }[currentPlayer?.color] || '')
      : '';

    // Identify tile type
    let bgClass = 'bg-slate-50 border-slate-300/90 shadow-inner';
    let icon = null;

    // Home Stretches
    if (r === 7 && c >= 1 && c <= 5) bgClass = 'bg-red-500/80 border-red-400';
    else if (c === 7 && r >= 1 && r <= 5) bgClass = 'bg-green-500/80 border-green-400';
    else if (r === 7 && c >= 9 && c <= 13) bgClass = 'bg-yellow-500/80 border-yellow-400';
    else if (c === 7 && r >= 9 && r <= 13) bgClass = 'bg-blue-500/80 border-blue-400';

    // Starting Tiles
    else if (r === 6 && c === 1) { bgClass = 'bg-red-500 border-red-300'; icon = <ArrowRight className="w-4 h-4 text-white font-black" />; }
    else if (r === 1 && c === 8) { bgClass = 'bg-green-500 border-green-300'; icon = <ArrowDown className="w-4 h-4 text-white font-black" />; }
    else if (r === 8 && c === 13) { bgClass = 'bg-yellow-500 border-yellow-300'; icon = <ArrowLeft className="w-4 h-4 text-white font-black" />; }
    else if (r === 13 && c === 6) { bgClass = 'bg-blue-500 border-blue-300'; icon = <ArrowUp className="w-4 h-4 text-white font-black" />; }

    // Star Tiles (Safe Spots)
    else if (r === 2 && c === 6) { icon = <Star className="w-4 h-4 text-yellow-300 fill-yellow-400" />; }
    else if (r === 6 && c === 12) { icon = <Star className="w-4 h-4 text-yellow-300 fill-yellow-400" />; }
    else if (r === 12 && c === 8) { icon = <Star className="w-4 h-4 text-yellow-300 fill-yellow-400" />; }
    else if (r === 8 && c === 2) { icon = <Star className="w-4 h-4 text-yellow-300 fill-yellow-400" />; }

    // Pawns on this cell
    const cellPawns = pawnGridMap.get(cellKey) || [];

    return (
      <div
        key={cellKey}
        style={{ gridRow: r + 1, gridColumn: c + 1 }}
        className={`relative flex items-center justify-center border transition-all duration-200 ${bgClass} ${moveTileClass}`}
      >
        {icon}

        {/* Render stacked pawns */}
        {cellPawns.length > 0 && (
          <div className="absolute inset-0 flex items-center justify-center p-0.5">
            {cellPawns.slice(0, 4).map((item, pIdx) => {
              const isValidPawnMove = currentPlayer && currentPlayer.id === gameState.currentPlayer?.id &&
                item.colorIndex === currentPlayer.colorIndex && 
                validMoves.includes(item.pawnId);

              return (
                <div
                  key={`${item.colorIndex}_${item.pawnId}`}
                  onClick={() => isValidPawnMove && onSelectPawn(item.pawnId)}
                  className={`pawn-token pawn-${item.color} ${isValidPawnMove ? 'movable-pawn' : ''} ${movementPulse?.colorIndex === item.colorIndex && movementPulse?.pawnId === item.pawnId ? 'pawn-moving' : ''}`}
                  style={{
                    transform: cellPawns.length > 1 ? `translate(${(pIdx % 2) * 6 - 3}px, ${Math.floor(pIdx / 2) * 6 - 3}px) scale(0.85)` : 'none'
                  }}
                  title={`${item.player.name}'s Pawn #${item.pawnId + 1}`}
                >
                  <span className="pawn-inner"></span>
                </div>
              );
            })}
            {cellPawns.length > 1 && (
              <span className="absolute -top-1 -right-1 bg-slate-900 text-yellow-400 border border-yellow-400/50 text-[9px] font-extrabold px-1 rounded-full z-20">
                x{cellPawns.length}
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  // Render 15x15 cells
  const gridCells = [];
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const cell = renderCell(r, c);
      if (cell) gridCells.push(cell);
    }
  }

  return (
    <div className="ludo-board-wrapper">
      <div className="ludo-board-container shadow-2xl ring-4 ring-slate-800">
        {/* Grid Layer */}
        <div className="ludo-grid">
          {gridCells}
        </div>

        {/* Yards (4 Corners) */}
        {/* Red Yard Top-Left */}
        <div className={`yard yard-red ${currentPlayer?.color === 'red' ? 'active-yard' : ''}`}>
          <div className="yard-inner">
            <div className="yard-header">
              <span className="font-bold text-xs uppercase text-red-200">{playersByColor[0]?.name || 'Red'}</span>
            </div>
            <div className="yard-spots">
              {[0, 1, 2, 3].map(pawnId => {
                const pawn = playersByColor[0]?.pawns.find(p => p.id === pawnId);
                const isYard = pawn?.pos === -1;
                const isValid = currentPlayer?.colorIndex === 0 && validMoves.includes(pawnId);

                return (
                  <div key={pawnId} className="yard-spot">
                    {isYard && (
                      <div
                        onClick={() => isValid && onSelectPawn(pawnId)}
                        className={`pawn-token pawn-red ${isValid ? 'movable-pawn' : ''}`}
                      >
                        <span className="pawn-inner"></span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Green Yard Top-Right */}
        <div className={`yard yard-green ${currentPlayer?.color === 'green' ? 'active-yard' : ''}`}>
          <div className="yard-inner">
            <div className="yard-header">
              <span className="font-bold text-xs uppercase text-green-200">{playersByColor[1]?.name || 'Green'}</span>
            </div>
            <div className="yard-spots">
              {[0, 1, 2, 3].map(pawnId => {
                const pawn = playersByColor[1]?.pawns.find(p => p.id === pawnId);
                const isYard = pawn?.pos === -1;
                const isValid = currentPlayer?.colorIndex === 1 && validMoves.includes(pawnId);

                return (
                  <div key={pawnId} className="yard-spot">
                    {isYard && (
                      <div
                        onClick={() => isValid && onSelectPawn(pawnId)}
                        className={`pawn-token pawn-green ${isValid ? 'movable-pawn' : ''}`}
                      >
                        <span className="pawn-inner"></span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Yellow Yard Bottom-Right */}
        <div className={`yard yard-yellow ${currentPlayer?.color === 'yellow' ? 'active-yard' : ''}`}>
          <div className="yard-inner">
            <div className="yard-header">
              <span className="font-bold text-xs uppercase text-yellow-200">{playersByColor[2]?.name || 'Yellow'}</span>
            </div>
            <div className="yard-spots">
              {[0, 1, 2, 3].map(pawnId => {
                const pawn = playersByColor[2]?.pawns.find(p => p.id === pawnId);
                const isYard = pawn?.pos === -1;
                const isValid = currentPlayer?.colorIndex === 2 && validMoves.includes(pawnId);

                return (
                  <div key={pawnId} className="yard-spot">
                    {isYard && (
                      <div
                        onClick={() => isValid && onSelectPawn(pawnId)}
                        className={`pawn-token pawn-yellow ${isValid ? 'movable-pawn' : ''}`}
                      >
                        <span className="pawn-inner"></span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Blue Yard Bottom-Left */}
        <div className={`yard yard-blue ${currentPlayer?.color === 'blue' ? 'active-yard' : ''}`}>
          <div className="yard-inner">
            <div className="yard-header">
              <span className="font-bold text-xs uppercase text-blue-200">{playersByColor[3]?.name || 'Blue'}</span>
            </div>
            <div className="yard-spots">
              {[0, 1, 2, 3].map(pawnId => {
                const pawn = playersByColor[3]?.pawns.find(p => p.id === pawnId);
                const isYard = pawn?.pos === -1;
                const isValid = currentPlayer?.colorIndex === 3 && validMoves.includes(pawnId);

                return (
                  <div key={pawnId} className="yard-spot">
                    {isYard && (
                      <div
                        onClick={() => isValid && onSelectPawn(pawnId)}
                        className={`pawn-token pawn-blue ${isValid ? 'movable-pawn' : ''}`}
                      >
                        <span className="pawn-inner"></span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Triangular Finish Area */}
        <div className={`center-home ${homeCelebration ? 'home-celebration' : ''}`}>
          <div className="tri red-tri"></div>
          <div className="tri green-tri"></div>
          <div className="tri yellow-tri"></div>
          <div className="tri blue-tri"></div>
          <div className="center-crown flex items-center justify-center">
            <Crown className="w-6 h-6 text-yellow-300 drop-shadow-md animate-bounce" />
          </div>
          {reaction && <div className="board-reaction" key={reaction}>{reaction}</div>}
        </div>
      </div>
    </div>
  );
}
