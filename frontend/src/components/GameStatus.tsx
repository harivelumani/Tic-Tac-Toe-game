interface GameStatusProps {
    gameState: any;
    myMark: 1 | 2;
    onRestart: () => void;
}

export default function GameStatus({ gameState, myMark, onRestart }: GameStatusProps) {
    const { status, currentTurn, winner } = gameState;

    let message = "";
    let alertClass = "";

    if (status === 'waiting') {
        message = "Waiting for match to start...";
        alertClass = "text-yellow-400";
    } else if (status === 'playing') {
        if (currentTurn === myMark) {
            message = "Your Turn!";
            alertClass = "text-cyan-400 font-bold drop-shadow-md";
        } else {
            message = "Opponent's Turn";
            alertClass = "text-slate-400";
        }
    } else if (status === 'finished') {
        if (winner === 'draw') {
            message = "It's a Draw!";
            alertClass = "text-yellow-400 font-black text-2xl";
        } else if (winner === myMark) {
            message = "You Won! 🎉";
            alertClass = "text-green-400 font-black text-3xl drop-shadow-[0_0_15px_rgba(74,222,128,0.8)]";
        } else {
            message = "You Lost! 💀";
            alertClass = "text-red-500 font-black text-3xl drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]";
        }
    }

    return (
        <div className="flex flex-col items-center mt-8 space-y-6 min-h-[120px]">
            <h2 className={`text-xl transition-all duration-300 ${alertClass}`}>
                {message}
            </h2>
            
            {status === 'finished' && (
                <button
                    onClick={onRestart}
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold rounded-full shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:-translate-y-1"
                >
                    Find New Match
                </button>
            )}
        </div>
    );
}
