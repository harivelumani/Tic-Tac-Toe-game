interface GameBoardProps {
    gameState: any;
    myMark: 1 | 2;
    onMove: (position: number) => void;
}

export default function GameBoard({ gameState, myMark, onMove }: GameBoardProps) {
    const { board, currentTurn, status, winningLine } = gameState;

    const isMyTurn = status === 'playing' && currentTurn === myMark;

    const renderCell = (index: number) => {
        const value = board[index];
        const isWinningCell = winningLine?.includes(index);
        
        return (
            <button
                key={index}
                onClick={() => onMove(index)}
                disabled={value !== null || !isMyTurn || status !== 'playing'}
                className={`
                    flex items-center justify-center text-5xl md:text-7xl w-24 h-24 md:w-32 md:h-32 m-2 
                    bg-slate-800 rounded-xl shadow-inner border-2 
                    ${isWinningCell ? 'border-green-400 bg-green-500/20' : 'border-slate-700'} 
                    ${!value && isMyTurn ? 'hover:bg-slate-700 cursor-pointer hover:border-cyan-500' : 'cursor-default'}
                    transition-all duration-300 transform ${!value && isMyTurn ? 'hover:scale-105' : ''}
                `}
            >
                {value === 1 && (
                    <span className="text-cyan-400 font-black filter drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-scale-in">
                        X
                    </span>
                )}
                {value === 2 && (
                    <span className="text-pink-500 font-black filter drop-shadow-[0_0_10px_rgba(236,72,153,0.8)] animate-scale-in">
                        O
                    </span>
                )}
            </button>
        );
    };

    return (
        <div className="flex flex-col items-center animate-fade-in-up">
            <div className="bg-slate-900 border-4 border-slate-700 p-4 rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                <div className="grid grid-cols-3 gap-2 relative">
                    {board.map((_: any, idx: number) => renderCell(idx))}
                </div>
            </div>
        </div>
    );
}
