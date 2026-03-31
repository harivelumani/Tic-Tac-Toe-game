/// <reference path="../node_modules/nakama-runtime/index.d.ts" />

interface GameState {
    board: (1 | 2 | null)[];
    players: nkruntime.Presence[];
    marks: { [userId: string]: 1 | 2 };
    currentTurn: 1 | 2;
    status: 'waiting' | 'playing' | 'finished';
    winner?: 1 | 2 | 'draw';
    winningLine?: number[];
}

const OP_CODES = {
    MOVE: 1,
    UPDATE: 2,
    REJECTED: 3,
};

const INITIAL_STATE: GameState = {
    board: Array(9).fill(null),
    players: [],
    marks: {},
    currentTurn: 1,
    status: 'waiting'
};

const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

function checkWinner(board: GameState['board']): { winner: 1 | 2 | null, line?: number[] } {
    for (const [a, b, c] of WINNING_COMBINATIONS) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a], line: [a, b, c] };
        }
    }
    return { winner: null };
}

function checkDraw(board: GameState['board']): boolean {
    return board.every(cell => cell !== null);
}
