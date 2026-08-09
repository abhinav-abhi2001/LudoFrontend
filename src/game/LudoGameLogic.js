const COLOR_NAMES = ['Red', 'Green', 'Yellow', 'Blue'];
const COLOR_CODES = ['red', 'green', 'yellow', 'blue'];
const COLOR_STARTS = [0, 13, 26, 39];
const SAFE_TRACK_INDICES = [0, 8, 13, 21, 26, 34, 39, 47];

class LudoGameEngine {
  constructor(roomCode, playerList, isAI = false) {
    this.roomCode = roomCode;
    this.isAI = isAI;
    this.status = 'WAITING'; // 'WAITING', 'PLAYING', 'FINISHED'
    this.turnIndex = 0; // Index in activePlayers array
    this.diceValue = null;
    this.hasRolled = false;
    this.consecutiveSixes = 0;
    this.logs = [];
    this.winners = []; // [{ name, color, rank, id }]

    // Initialize 4 seats
    this.players = playerList.map((p, idx) => ({
      id: p.id || `p_${idx}`,
      name: p.name || `Player ${idx + 1}`,
      avatar: p.avatar || 'avatar-1',
      colorIndex: idx,
      color: COLOR_CODES[idx],
      colorName: COLOR_NAMES[idx],
      isAI: !!p.isAI,
      isFinished: false,
      rank: null,
      tokensHome: 0,
      // 4 pawns for each player, pos: -1 means yard, 0..50 outer track, 51..55 stretch, 56 home
      pawns: [
        { id: 0, pos: -1 },
        { id: 1, pos: -1 },
        { id: 2, pos: -1 },
        { id: 3, pos: -1 }
      ]
    }));
  }

  // Get current active player whose turn it is
  getCurrentPlayer() {
    return this.players[this.turnIndex];
  }

  // Get absolute global track tile index (0 to 51) for a pawn
  getGlobalTrackIndex(colorIndex, pos) {
    if (pos < 0 || pos > 50) return null;
    return (COLOR_STARTS[colorIndex] + pos) % 52;
  }

  // Roll the dice (server authoritative or Pass & Play roll)
  rollDice() {
    if (this.hasRolled) {
      return { success: false, message: 'Dice already rolled' };
    }

    const value = Math.floor(Math.random() * 6) + 1;
    this.diceValue = value;
    this.hasRolled = true;

    const currentPlayer = this.getCurrentPlayer();
    let logMsg = `${currentPlayer.name} (${currentPlayer.colorName}) rolled a ${value}!`;

    if (value === 6) {
      this.consecutiveSixes += 1;
    } else {
      this.consecutiveSixes = 0;
    }

    // 3 consecutive 6s rule: lose turn
    if (this.consecutiveSixes === 3) {
      this.addLog(`${currentPlayer.name} rolled 6 three times! Turn passed.`);
      this.consecutiveSixes = 0;
      this.nextTurn();
      return { success: true, value, autoPassed: true, reason: 'three_sixes' };
    }

    // Check valid moves for this dice value
    const validMoves = this.getValidMovesForCurrentPlayer(value);

    this.addLog(logMsg);

    if (validMoves.length === 0) {
      this.addLog(`No valid moves for ${currentPlayer.name}. Turn passed.`);
      // Turn passes automatically
      setTimeout(() => {}, 0);
      return { success: true, value, validMoves: [], autoPassNeeded: true };
    }

    return { success: true, value, validMoves, autoPassNeeded: false };
  }

  // Calculate valid moves for current player with current dice value
  getValidMovesForCurrentPlayer(diceVal = this.diceValue) {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer || currentPlayer.isFinished || !diceVal) return [];

    const validPawnIds = [];

    currentPlayer.pawns.forEach((pawn) => {
      if (pawn.pos === 56) return; // Already home

      if (pawn.pos === -1) {
        // Must roll 6 to enter
        if (diceVal === 6) {
          validPawnIds.push(pawn.id);
        }
      } else {
        const nextPos = pawn.pos + diceVal;
        if (nextPos <= 56) {
          validPawnIds.push(pawn.id);
        }
      }
    });

    return validPawnIds;
  }

  // Move a specific pawn
  movePawn(pawnId) {
    if (!this.hasRolled || !this.diceValue) {
      return { success: false, message: 'Roll the dice first' };
    }

    const currentPlayer = this.getCurrentPlayer();
    const pawn = currentPlayer.pawns.find(p => p.id === pawnId);

    if (!pawn) {
      return { success: false, message: 'Invalid pawn ID' };
    }

    const dice = this.diceValue;
    const oldPos = pawn.pos;
    let newPos = oldPos;

    if (oldPos === -1) {
      if (dice !== 6) {
        return { success: false, message: 'Need a 6 to release pawn' };
      }
      newPos = 0; // Move onto starting tile
    } else {
      newPos = oldPos + dice;
      if (newPos > 56) {
        return { success: false, message: 'Move exceeds home target' };
      }
    }

    pawn.pos = newPos;

    let capturedOpponent = null;
    let bonusTurn = false;

    // Check if reached Home (56)
    if (newPos === 56) {
      currentPlayer.tokensHome += 1;
      bonusTurn = true;
      this.addLog(`${currentPlayer.name}'s token reached HOME!`);

      if (currentPlayer.tokensHome === 4) {
        currentPlayer.isFinished = true;
        const rank = this.winners.length + 1;
        currentPlayer.rank = rank;
        this.winners.push({
          name: currentPlayer.name,
          color: currentPlayer.color,
          rank,
          id: currentPlayer.id
        });
        this.addLog(`🏆 ${currentPlayer.name} finished in Rank #${rank}!`);
      }
    } else if (newPos >= 0 && newPos <= 50) {
      // Check capture on main outer track
      const targetGlobalIndex = this.getGlobalTrackIndex(currentPlayer.colorIndex, newPos);
      const isSafeSpot = SAFE_TRACK_INDICES.includes(targetGlobalIndex);

      if (!isSafeSpot) {
        // Find opponent pawns on target global track tile
        let matchingOpponents = [];
        this.players.forEach((otherP, otherColorIdx) => {
          if (otherColorIdx === currentPlayer.colorIndex) return; // Same team/color
          otherP.pawns.forEach(opPawn => {
            if (opPawn.pos >= 0 && opPawn.pos <= 50) {
              const opGlobalIndex = this.getGlobalTrackIndex(otherColorIdx, opPawn.pos);
              if (opGlobalIndex === targetGlobalIndex) {
                matchingOpponents.push({ player: otherP, pawn: opPawn });
              }
            }
          });
        });

        // Capture if exactly 1 opponent pawn on that tile
        if (matchingOpponents.length === 1) {
          const victim = matchingOpponents[0];
          victim.pawn.pos = -1; // Send back to yard
          capturedOpponent = victim.player.name;
          bonusTurn = true;
          this.addLog(`💥 ${currentPlayer.name} captured ${victim.player.name}'s token!`);
        }
      }
    }

    // Check bonus turn condition (rolled 6, reached home, or captured token)
    if (dice === 6) {
      bonusTurn = true;
    }

    // Check if game is complete (3 finished players or only 1 left playing)
    const activeRemaining = this.players.filter(p => !p.isFinished);
    if (activeRemaining.length <= 1) {
      if (activeRemaining.length === 1) {
        const lastPlayer = activeRemaining[0];
        lastPlayer.isFinished = true;
        lastPlayer.rank = this.winners.length + 1;
        this.winners.push({
          name: lastPlayer.name,
          color: lastPlayer.color,
          rank: lastPlayer.rank,
          id: lastPlayer.id
        });
      }
      this.status = 'FINISHED';
      this.addLog(`🎉 GAME OVER! Winner is ${this.winners[0]?.name}!`);
    }

    // Reset roll state
    this.hasRolled = false;
    this.diceValue = null;

    if (this.status !== 'FINISHED') {
      if (bonusTurn) {
        this.addLog(`⭐ ${currentPlayer.name} gets a BONUS TURN!`);
      } else {
        this.nextTurn();
      }
    }

    return {
      success: true,
      pawnId,
      oldPos,
      newPos,
      capturedOpponent,
      bonusTurn,
      gameFinished: this.status === 'FINISHED',
      winners: this.winners
    };
  }

  // Advance turn to next active player
  nextTurn() {
    this.hasRolled = false;
    this.diceValue = null;
    this.consecutiveSixes = 0;

    if (this.status === 'FINISHED') return;

    let count = 0;
    do {
      this.turnIndex = (this.turnIndex + 1) % this.players.length;
      count++;
    } while (this.players[this.turnIndex].isFinished && count < 4);

    const nextP = this.getCurrentPlayer();
    this.addLog(`Turn: ${nextP.name} (${nextP.colorName})`);
  }

  addLog(message) {
    this.logs.unshift({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      text: message
    });
    if (this.logs.length > 50) this.logs.pop();
  }

  getPublicState() {
    return {
      roomCode: this.roomCode,
      status: this.status,
      turnIndex: this.turnIndex,
      currentPlayer: this.getCurrentPlayer(),
      diceValue: this.diceValue,
      hasRolled: this.hasRolled,
      players: this.players,
      winners: this.winners,
      logs: this.logs
    };
  }
}

module.exports = LudoGameEngine;
