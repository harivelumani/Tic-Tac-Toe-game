import { useState } from 'react';
import type { Match } from '@heroiclabs/nakama-js';
import { nakama } from '../services/nakamaClient';

export default function Matchmaking({ onMatchFound }: { onMatchFound: (match: Match) => void }) {
    const [searching, setSearching] = useState(false);
    const [error, setError] = useState("");

    const handleFindMatch = async () => {
        setSearching(true);
        setError("");
        try {
            const match = await nakama.findMatch();
            onMatchFound(match);
        } catch (err: any) {
            setError(err.message || "Failed to find match");
            setSearching(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center space-y-8 animate-fade-in">
            <h2 className="text-3xl sm:text-4xl font-black text-white drop-shadow-lg">
                Ready for a match?
            </h2>
            <p className="text-slate-400 max-w-md">
                Find an opponent online and prove you are the real Tic-Tac-Toe master. Matches are automatically assigned.
            </p>
            
            {error && <div className="text-red-500 bg-red-500/10 px-4 py-2 rounded-lg">{error}</div>}

            <button 
                onClick={handleFindMatch} 
                className="relative group px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-xl hover:bg-slate-200 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.4)]"
            >
                {searching ? (
                    <span className="flex items-center space-x-3">
                        <svg className="animate-spin h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Finding Opponent...</span>
                    </span>
                ) : (
                    "Find Match"
                )}
            </button>
            
            {searching && (
                <p className="text-cyan-400 animate-pulse mt-4 font-semibold">
                    Waiting for another player to join...
                </p>
            )}
        </div>
    );
}
