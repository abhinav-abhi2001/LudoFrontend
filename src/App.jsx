import React, { useState, useEffect, useRef } from 'react';
import LoginModal from './components/LoginModal';
import ModeSelectModal from './components/ModeSelectModal';
import LudoBoard from './components/LudoBoard';
import PlayerCard from './components/PlayerCard';
import ChatBox from './components/ChatBox';
import GameLogs from './components/GameLogs';
import WinnerModal from './components/WinnerModal';
import LeaderboardModal from './components/LeaderboardModal';
import VoiceChatControls from './components/VoiceChatControls';
import InviteModal from './components/InviteModal';

import LudoGameEngine from '../src/game/LudoGameLogic';
import { socket } from './services/socket';
import { soundFX } from './services/sound';
import { Volume2, VolumeX, Trophy, Users, Copy, Check, Share2, QrCode, Sparkles } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [gameMode, setGameMode] = useState(null); // 'local', 'online', 'ai'
  const [showModeModal, setShowModeModal] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [muted, setMuted] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Auto room code from URL ?room=LUDO-1234
  const [urlRoomCode, setUrlRoomCode] = useState('');

  // Local Game Instance or Online Socket Game State
  const [localEngine, setLocalEngine] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [validMoves, setValidMoves] = useState([]);
  const [isRolling, setIsRolling] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [captureNotice, setCaptureNotice] = useState('');
  const [homeNotice, setHomeNotice] = useState('');
  const [movementPulse, setMovementPulse] = useState(null);
  const [boardReaction, setBoardReaction] = useState('');
  const lastTurnAnnouncement = useRef('');

  const announce = (message) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = 'en-IN';
    speech.rate = 0.95;
    speech.pitch = 1.05;
    window.speechSynthesis.speak(speech);
  };

  // Auto-login check from localStorage & check URL query params for ?room=CODE
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setUrlRoomCode(roomParam.toUpperCase());
    }

    const savedName = localStorage.getItem('ludo_username');
    const savedAvatar = localStorage.getItem('ludo_avatar');
    if (savedName) {
      setCurrentUser({ name: savedName, avatar: savedAvatar || 'avatar-1' });
      setShowModeModal(true);
    }
  }, []);

  // Socket.io listener for Online Rooms
  useEffect(() => {
    socket.on('game_state_update', (updatedState) => {
      setGameState(updatedState);
      const currentPlayer = updatedState.players[updatedState.turnIndex];
      if (updatedState.status === 'PLAYING' && currentPlayer) {
        const turnKey = `${updatedState.roomCode}:${currentPlayer.id}:${updatedState.turnIndex}`;
        if (lastTurnAnnouncement.current !== turnKey) {
          lastTurnAnnouncement.current = turnKey;
          announce(currentPlayer.id === socket.id
            ? 'Your turn. Roll the dice.'
            : `${currentPlayer.name}'s turn. Please play.`);
        }
      }
      if (updatedState.hasRolled && updatedState.diceValue) {
        // Calculate valid moves for current player view
        const currentP = updatedState.players[updatedState.turnIndex];
        if (currentP?.id === socket.id) {
          const engine = new LudoGameEngine(updatedState.roomCode, updatedState.players);
          Object.assign(engine, updatedState);
          setValidMoves(engine.getValidMovesForCurrentPlayer(updatedState.diceValue));
        }
      } else {
        setValidMoves([]);
      }
    });

    socket.on('chat_message', (msg) => {
      setChatMessages((prev) => [...prev, msg]);
      if (msg.text && msg.text.length <= 8 && !/[a-z0-9]/i.test(msg.text)) {
        setBoardReaction(msg.text);
        setTimeout(() => setBoardReaction(''), 1600);
      }
    });

    socket.on('pawn_captured', ({ playerName }) => {
      soundFX.playCapture();
      announce(`${playerName}'s pawn was cut and sent home.`);
      setCaptureNotice(`💥 ${playerName}'s pawn was sent home!`);
      setTimeout(() => setCaptureNotice(''), 1800);
    });

    socket.on('pawn_home', ({ playerName }) => {
      soundFX.playHome();
      announce(`${playerName} moved a pawn home.`);
      setHomeNotice(`🏆 ${playerName}'s pawn reached home!`);
      setTimeout(() => setHomeNotice(''), 1800);
    });

    socket.on('pawn_moved', (movement) => {
      soundFX.playStep();
      setMovementPulse(movement);
      setTimeout(() => setMovementPulse(null), 650);
    });

    return () => {
      socket.off('game_state_update');
      socket.off('chat_message');
      socket.off('pawn_captured');
      socket.off('pawn_home');
      socket.off('pawn_moved');
    };
  }, []);

  // User handles login
  const handleLogin = (user) => {
    setCurrentUser(user);
    setShowModeModal(true);
  };

  // User selects game mode
  const handleSelectMode = ({ mode, players, roomCode, playerName, avatar }) => {
    setShowModeModal(false);
    setGameMode(mode.startsWith('online') ? 'online' : mode);

    if (mode === 'local') {
      const engine = new LudoGameEngine('LOCAL-ROOM', players);
      engine.status = 'PLAYING';
      setLocalEngine(engine);
      setGameState(engine.getPublicState());
      setValidMoves([]);
    } else if (mode === 'ai') {
      const pList = [
        { id: 'p1', name: playerName || 'You', avatar: avatar || 'avatar-1', isAI: false },
        { id: 'bot_1', name: 'Apex Bot', avatar: 'avatar-2', isAI: true },
        { id: 'bot_2', name: 'Ninja Bot', avatar: 'avatar-3', isAI: true },
        { id: 'bot_3', name: 'Master Bot', avatar: 'avatar-4', isAI: true }
      ];
      const engine = new LudoGameEngine('AI-ROOM', pList, true);
      engine.status = 'PLAYING';
      setLocalEngine(engine);
      setGameState(engine.getPublicState());
      setValidMoves([]);
    } else if (mode === 'online_create') {
      socket.connect();
      socket.emit('create_room', { playerName, avatar }, (res) => {
        if (res.success) {
          setGameState(res.gameState);
        }
      });
    } else if (mode === 'online_join') {
      socket.connect();
      socket.emit('join_room', { roomCode, playerName, avatar }, (res) => {
        if (res.success) {
          setGameState(res.gameState);
        } else {
          alert(res.message || 'Could not join room');
          setShowModeModal(true);
        }
      });
    }
  };

  // Roll Dice Action
  const handleRollDice = () => {
    if (isRolling || !gameState || gameState.hasRolled) return;

    if (gameMode === 'online' && gameState.currentPlayer?.id !== socket.id) return;

    soundFX.playDiceRoll();
    setIsRolling(true);

    setTimeout(() => {
      setIsRolling(false);

      if (gameMode === 'online') {
        socket.emit('roll_dice', { roomCode: gameState.roomCode });
      } else if (localEngine) {
        const rollRes = localEngine.rollDice();
        setGameState(localEngine.getPublicState());

        if (rollRes.success) {
          if (rollRes.autoPassNeeded) {
            setTimeout(() => {
              localEngine.nextTurn();
              setGameState(localEngine.getPublicState());
              setValidMoves([]);
              triggerAITurnIfNeeded(localEngine);
            }, 1200);
          } else {
            setValidMoves(rollRes.validMoves || []);
          }
        }
      }
    }, 600);
  };

  // Move Pawn Action
  const handleMovePawn = (pawnId) => {
    if (!gameState || !gameState.hasRolled) return;

    if (gameMode === 'online' && gameState.currentPlayer?.id !== socket.id) return;

    if (gameMode === 'online') {
      socket.emit('move_pawn', { roomCode: gameState.roomCode, pawnId });
    } else if (localEngine) {
      const moveRes = localEngine.movePawn(pawnId);

        if (moveRes.success) {
          setMovementPulse({
            colorIndex: gameState.currentPlayer?.colorIndex,
            pawnId
          });
          setTimeout(() => setMovementPulse(null), 650);
          if (moveRes.oldPos === -1 && moveRes.newPos === 0) soundFX.playRelease();
          else if (moveRes.capturedOpponent) soundFX.playCapture();
          else soundFX.playStep();

          if (moveRes.newPos === 56) {
            soundFX.playHome();
            announce(`${gameState.currentPlayer?.name || 'Player'} moved a pawn home.`);
            setHomeNotice(`🏆 ${gameState.currentPlayer?.name || 'Player'}'s pawn reached home!`);
            setTimeout(() => setHomeNotice(''), 1800);
          }

        setGameState(localEngine.getPublicState());
        setValidMoves([]);

        if (localEngine.status === 'FINISHED') {
          const winner = localEngine.winners[0];
          fetch('/api/auth/stats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: winner.name, isWinner: true })
          }).catch(err => console.warn('Stats update offline:', err));
        } else {
          triggerAITurnIfNeeded(localEngine);
        }
      }
    }
  };

  // AI Turn Execution loop
  const triggerAITurnIfNeeded = (engine) => {
    if (engine.status !== 'PLAYING') return;

    const currentP = engine.getCurrentPlayer();
    if (!currentP || !currentP.isAI || currentP.isFinished) return;

    setTimeout(() => {
      soundFX.playDiceRoll();
      setIsRolling(true);

      setTimeout(() => {
        setIsRolling(false);
        const rollRes = engine.rollDice();
        setGameState(engine.getPublicState());

        if (rollRes.autoPassNeeded) {
          setTimeout(() => {
            engine.nextTurn();
            setGameState(engine.getPublicState());
            triggerAITurnIfNeeded(engine);
          }, 1000);
        } else if (rollRes.validMoves && rollRes.validMoves.length > 0) {
          setTimeout(() => {
            let chosenId = rollRes.validMoves[0];
            let maxScore = -99;
            rollRes.validMoves.forEach(pid => {
              const pawn = currentP.pawns.find(p => p.id === pid);
              let score = pawn.pos === -1 ? 40 : pawn.pos + rollRes.value;
              if (pawn.pos + rollRes.value === 56) score += 100;
              if (score > maxScore) {
                maxScore = score;
                chosenId = pid;
              }
            });

            const mRes = engine.movePawn(chosenId);
            setGameState(engine.getPublicState());
            triggerAITurnIfNeeded(engine);
          }, 800);
        }
      }, 600);
    }, 1000);
  };

  // Host starts online game
  const handleStartOnlineGame = () => {
    if (!gameState?.roomCode) return;
    socket.emit('start_game', { roomCode: gameState.roomCode });
  };

  // Send chat message in online room
  const handleSendChat = (text) => {
    if (!gameState?.roomCode) return;
    socket.emit('chat_message', {
      roomCode: gameState.roomCode,
      text,
      senderName: currentUser?.name || 'Player'
    });
  };

  const copyRoomCode = () => {
    if (gameState?.roomCode) {
      navigator.clipboard.writeText(gameState.roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const players = gameState?.players || [];
  const turnIndex = gameState?.turnIndex || 0;
  const activePlayer = players[turnIndex];
  const turnBannerTheme = {
    red: 'border-red-400/60 bg-red-950/90',
    green: 'border-green-400/60 bg-green-950/90',
    yellow: 'border-yellow-400/60 bg-yellow-950/90',
    blue: 'border-blue-400/60 bg-blue-950/90'
  }[activePlayer?.color] || 'border-slate-600 bg-slate-900/90';
  const playersByColor = [0, 1, 2, 3].map((colorIndex) =>
    players.find((player) => player.colorIndex === colorIndex)
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-amber-500 selection:text-slate-950 flex flex-col justify-between">
      {/* Dynamic Glow Overlay */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none z-0"></div>
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none z-0"></div>

      {/* Top Navbar */}
      <nav className="w-full px-4 sm:px-8 py-3.5 bg-slate-900/90 border-b border-slate-800/80 backdrop-blur-xl flex items-center justify-between sticky top-0 z-40 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black flex items-center justify-center text-xl shadow-lg shadow-amber-500/25 ring-2 ring-amber-400/30 animate-pulse">
            🎲
          </div>
          <div>
            <h1 className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent flex items-center gap-1.5">
              LUDO KINGDOM <Sparkles className="w-4 h-4 text-amber-400 hidden sm:inline" />
            </h1>
            <div className="text-[10px] text-amber-200/80 font-bold tracking-widest uppercase flex items-center gap-2">
              <span>{gameMode ? `Mode: ${gameMode.toUpperCase()}` : 'Online 4-Player Arena'}</span>
            </div>
          </div>
        </div>

        {/* Room Code & Invite button if Online */}
        {gameState?.roomCode && gameMode === 'online' && (
          <div className="flex items-center gap-2 bg-slate-800/90 border border-amber-500/30 px-3.5 py-1.5 rounded-2xl shadow-inner">
            <span className="text-xs text-slate-400 font-bold hidden sm:inline">Room:</span>
            <span className="text-sm font-mono font-extrabold text-amber-400 tracking-wider">{gameState.roomCode}</span>
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs rounded-xl flex items-center gap-1 border border-amber-500/40 transition cursor-pointer"
              title="Invite Friends & Get QR Code"
            >
              <Share2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Invite</span>
            </button>
          </div>
        )}

        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Voice Chat Controls (Mic On/Off & Speaker) when Online */}
          {gameMode === 'online' && gameState?.roomCode && (
            <VoiceChatControls
              roomCode={gameState.roomCode}
              isOnline={gameMode === 'online'}
            />
          )}

          <button
            onClick={() => soundFX.toggleMute() && setMuted(!muted)}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/60 text-slate-300 transition cursor-pointer"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={() => setShowLeaderboard(true)}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/60 text-amber-400 transition cursor-pointer flex items-center gap-1.5 text-xs font-bold shadow-sm"
          >
            <Trophy className="w-4 h-4 text-amber-400" /> <span className="hidden md:inline">Leaderboard</span>
          </button>

          {currentUser && (
            <button
              onClick={() => {
                setGameState(null);
                setShowModeModal(true);
              }}
              className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Users className="w-4 h-4" /> <span className="hidden md:inline">Game Modes</span>
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      {gameState?.status === 'PLAYING' && activePlayer && (
        <div className={`mx-auto mt-3 flex w-[calc(100%-1.5rem)] max-w-5xl items-center justify-center gap-2 rounded-2xl border px-4 py-2 text-center text-xs font-black uppercase tracking-wide shadow-lg transition-all ${
          activePlayer.id === socket.id
            ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-amber-400/40'
            : `${turnBannerTheme} text-white`
        }`}>
          <span className="text-base">🎯</span>
          {activePlayer.id === socket.id ? 'YOUR TURN — ROLL THE DICE' : `${activePlayer.name}'S TURN — ${activePlayer.colorName}`}
          <span className="text-base">🎲</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start z-10 flex-1">
        {/* On phones, the current player is always shown before the board. */}
        <section className="lg:hidden">
          <PlayerCard
            player={players[turnIndex]}
            isTurn={gameState?.status === 'PLAYING'}
            canPlay={gameMode !== 'online' || players[turnIndex]?.id === socket.id}
            diceValue={gameState?.diceValue}
            hasRolled={gameState?.hasRolled}
            isRolling={isRolling}
            onRollDice={handleRollDice}
          />
        </section>

        {/* Left Column: Player 1 (Red) & Player 4 (Blue) */}
        <div className="hidden lg:col-span-3 lg:flex lg:flex-col lg:justify-between lg:space-y-4">
          <PlayerCard
            player={playersByColor[0]}
            isTurn={gameState?.status === 'PLAYING' && turnIndex === 0}
            canPlay={gameMode !== 'online' || playersByColor[0]?.id === socket.id}
            diceValue={turnIndex === 0 ? gameState?.diceValue : null}
            hasRolled={gameState?.hasRolled}
            isRolling={turnIndex === 0 && isRolling}
            onRollDice={handleRollDice}
          />

          <div className="hidden lg:block">
            <GameLogs logs={gameState?.logs || []} />
          </div>

          <PlayerCard
            player={playersByColor[3]}
            isTurn={gameState?.status === 'PLAYING' && turnIndex === 3}
            canPlay={gameMode !== 'online' || playersByColor[3]?.id === socket.id}
            diceValue={turnIndex === 3 ? gameState?.diceValue : null}
            hasRolled={gameState?.hasRolled}
            isRolling={turnIndex === 3 && isRolling}
            onRollDice={handleRollDice}
          />
        </div>

        {/* Center Column: The 15x15 Ludo Board */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          {/* Online Room Waiting Room Banner */}
          {gameMode === 'online' && gameState?.status === 'WAITING' && (
            <div className="mb-4 w-full p-4 bg-indigo-950/80 border border-indigo-500/40 rounded-2xl text-center space-y-3 shadow-2xl glass-card animate-fade-in">
              <h3 className="text-sm font-extrabold text-indigo-300 flex items-center justify-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" /> Waiting for Friends to Join ({players.length}/4)
              </h3>
              <p className="text-xs text-slate-300">
                Share Code <strong className="text-amber-400 font-mono text-sm">{gameState.roomCode}</strong> or click Invite to send direct link & QR code!
              </p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="py-2 px-4 bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 text-amber-300 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> Share Link & QR
                </button>
                {players.length >= 2 && players[0]?.id === socket.id && (
                  <button
                    onClick={handleStartOnlineGame}
                    className="py-2 px-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-indigo-600/40 transition"
                  >
                    Start Game Now
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Ludo Board component */}
          <LudoBoard
            gameState={gameState}
            validMoves={validMoves}
            onSelectPawn={handleMovePawn}
            homeCelebration={Boolean(homeNotice)}
            movementPulse={movementPulse}
            reaction={boardReaction}
          />
          {captureNotice && (
            <div className="mt-3 rounded-full border-2 border-rose-300 bg-rose-600 px-5 py-2 text-sm font-black text-white shadow-lg shadow-rose-500/50 animate-bounce">
              {captureNotice}
            </div>
          )}
          {homeNotice && (
            <div className="mt-3 rounded-full border-2 border-amber-200 bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 text-sm font-black text-slate-950 shadow-lg shadow-amber-400/60 animate-bounce">
              {homeNotice}
            </div>
          )}
          {gameMode === 'online' && (
            <div className="mt-4 h-64 w-full lg:hidden">
              <ChatBox messages={chatMessages} onSendMessage={handleSendChat} playerName={currentUser?.name} />
            </div>
          )}

        </div>

        {/* Right Column: Player 2 (Green) & Player 3 (Yellow) + Chat */}
        <div className="hidden lg:col-span-3 lg:flex lg:flex-col lg:justify-between lg:space-y-4">
          <PlayerCard
            player={playersByColor[1]}
            isTurn={gameState?.status === 'PLAYING' && turnIndex === 1}
            canPlay={gameMode !== 'online' || playersByColor[1]?.id === socket.id}
            diceValue={turnIndex === 1 ? gameState?.diceValue : null}
            hasRolled={gameState?.hasRolled}
            isRolling={turnIndex === 1 && isRolling}
            onRollDice={handleRollDice}
          />

          {gameMode === 'online' ? (
            <div className="h-64 lg:h-72">
              <ChatBox
                messages={chatMessages}
                onSendMessage={handleSendChat}
                playerName={currentUser?.name}
              />
            </div>
          ) : (
            <div className="block lg:hidden">
              <GameLogs logs={gameState?.logs || []} />
            </div>
          )}

          <PlayerCard
            player={playersByColor[2]}
            isTurn={gameState?.status === 'PLAYING' && turnIndex === 2}
            canPlay={gameMode !== 'online' || playersByColor[2]?.id === socket.id}
            diceValue={turnIndex === 2 ? gameState?.diceValue : null}
            hasRolled={gameState?.hasRolled}
            isRolling={turnIndex === 2 && isRolling}
            onRollDice={handleRollDice}
          />
        </div>
      </main>

      {/* Modals & Overlays */}
      {!currentUser && (
        <LoginModal
          onLogin={handleLogin}
          openLeaderboard={() => setShowLeaderboard(true)}
        />
      )}

      {currentUser && showModeModal && (
        <ModeSelectModal
          currentUser={currentUser}
          initialRoomCode={urlRoomCode}
          onSelectMode={handleSelectMode}
          onBackToLogin={() => setCurrentUser(null)}
        />
      )}

      {showInviteModal && gameState?.roomCode && (
        <InviteModal
          roomCode={gameState.roomCode}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {gameState?.status === 'FINISHED' && (
        <WinnerModal
          winners={gameState.winners}
          onRestart={() => setShowModeModal(true)}
          onHome={() => {
            setGameState(null);
            setShowModeModal(true);
          }}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal onClose={() => setShowLeaderboard(false)} />
      )}
    </div>
  );
}
