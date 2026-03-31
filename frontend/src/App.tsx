import { useState, useEffect } from 'react';
import type { Match } from '@heroiclabs/nakama-js';
import { nakama } from './services/nakamaClient';
import Lobby from './components/Lobby';
import Matchmaking from './components/Matchmaking';
import GameBoard from './components/GameBoard';
import GameStatus from './components/GameStatus';

export default function App() {
    const [auth, setAuth] = useState(false);
    const [match, setMatch] = useState<Match | null>(null);
    const [gameState, setGameState] = useState<any>(null);
    const [myMark, setMyMark] = useState<1 | 2>(1);

    useEffect(() => {
        // Try to restore session
        nakama.restoreSession().then(session => {
            if (session) {
                setAuth(true);
            }
        });

        // Cleanup on unmount
        return () => {
            nakama.disconnect();
        };
    }, []);

    // Socket message listener whenever match state changes
    useEffect(() => {
        if (!nakama.socket) return;
        
        const onMatchData = (message: any) => {
            if (message.match_data.op_code === 2) { // UPDATE
                const decodedStr = new TextDecoder().decode(message.match_data.data);
                const state = JSON.parse(decodedStr);
                setGameState(state);
                
                // My mark
                if (nakama.session && nakama.session.user_id && state.marks[nakama.session.user_id]) {
                    setMyMark(state.marks[nakama.session.user_id]);
                }
            }
        };

        nakama.socket.onmatchdata = onMatchData;
    }, [match]);

    const handleMove = (position: number) => {
        if (!match || !nakama.socket || !gameState || gameState.status !== 'playing') return;
        if (gameState.currentTurn !== myMark) return;

        const data = new TextEncoder().encode(JSON.stringify({ position }));
        
        nakama.socket.sendMatchState(match.match_id, 1, data); // 1 = MOVE opcode
    };

    const handleLeaveMatch = () => {
        if (match && nakama.socket) {
            nakama.socket.leaveMatch(match.match_id);
        }
        setMatch(null);
        setGameState(null);
    };

    if (!auth) {
        return <Lobby onAuth={() => setAuth(true)} />;
    }

    if (!match || !gameState) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center">
                <header className="w-full p-4 flex justify-between items-center bg-slate-800 border-b border-slate-700 shadow-xl">
                    <h1 className="text-xl font-bold text-cyan-400">Tic-Tac-Toe</h1>
                    <button 
                        onClick={() => { nakama.disconnect(); setAuth(false); }}
                        className="text-sm text-slate-400 hover:text-white transition-colors"
                    >
                        Sign Out
                    </button>
                </header>
                <main className="flex-1 w-full max-w-4xl flex items-center justify-center">
                    <Matchmaking onMatchFound={(m) => setMatch(m)} />
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 border-x border-slate-800">
            <header className="w-full p-6 flex justify-between items-center bg-slate-800 border-b border-slate-700 shadow-2xl sticky top-0 z-10">
                <div className="flex items-center space-x-4 animate-fade-in-down">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight text-white">
                            Match in Progress
                        </h1>
                        <p className="text-sm text-slate-400 font-medium tracking-wide">
                            You are playing as {myMark === 1 ? <span className="text-cyan-400 font-bold">Player X</span> : <span className="text-pink-500 font-bold">Player O</span>}
                        </p>
                    </div>
                </div>
                
                <button 
                    onClick={handleLeaveMatch}
                    className="px-6 py-2.5 text-sm font-bold text-red-400 border-2 border-red-500/20 rounded-full hover:bg-red-500/10 hover:border-red-500/50 transition-all duration-300"
                >
                    Leave Match
                </button>
            </header>
            
            <main className="flex-1 w-full max-w-6xl mx-auto flex flex-col items-center justify-center py-12 px-4 shadow-[inset_0_50px_100px_rgba(15,23,42,1)]">
                <div className="w-full max-w-2xl bg-slate-800/50 backdrop-blur-xl p-8 rounded-3xl border border-slate-700 shadow-[0_0_60px_rgba(0,0,0,0.4)]">
                    <div className="flex flex-col md:flex-row items-center justify-around w-full mb-12">
                        {/* Player 1 details */}
                        <div className={`flex flex-col items-center space-y-3 p-6 rounded-2xl transition-all duration-300 ${gameState.currentTurn === 1 ? 'bg-slate-700/50 ring-2 ring-cyan-500/50 transform scale-105' : 'opacity-70 grayscale'}`}>
                            <div className="w-16 h-16 rounded-full bg-cyan-500 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.6)]">
                                <span className="text-3xl font-black text-white">X</span>
                            </div>
                            <span className="font-bold text-white tracking-wide">Player 1 {myMark === 1 && <span className="text-xs ml-1 font-normal text-cyan-300 bg-cyan-900 px-2 py-0.5 rounded-full">(You)</span>}</span>
                        </div>
                        
                        <div className="text-4xl font-black text-slate-600 my-4 md:my-0 tracking-widest px-4">VS</div>
                        
                        {/* Player 2 details */}
                        <div className={`flex flex-col items-center space-y-3 p-6 rounded-2xl transition-all duration-300 ${gameState.currentTurn === 2 ? 'bg-slate-700/50 ring-2 ring-pink-500/50 transform scale-105' : 'opacity-70 grayscale'}`}>
                            <div className="w-16 h-16 rounded-full bg-pink-500 flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.6)]">
                                <span className="text-3xl font-black text-white">O</span>
                            </div>
                            <span className="font-bold text-white tracking-wide">Player 2 {myMark === 2 && <span className="text-xs ml-1 font-normal text-pink-300 bg-pink-900 px-2 py-0.5 rounded-full">(You)</span>}</span>
                        </div>
                    </div>

                    <GameBoard 
                        gameState={gameState} 
                        myMark={myMark} 
                        onMove={handleMove} 
                    />
                    
                    <GameStatus 
                        gameState={gameState} 
                        myMark={myMark} 
                        onRestart={handleLeaveMatch} 
                    />
                </div>
            </main>
        </div>
    );
}
