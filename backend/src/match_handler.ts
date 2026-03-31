let matchInit: nkruntime.MatchInitFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, params: {[joinMessage: string]: string}) {
    logger.debug('Match initialized');
    return {
        state: INITIAL_STATE,
        tickRate: 10,
        label: 'tic-tac-toe'
    };
};

let matchJoinAttempt: nkruntime.MatchJoinAttemptFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, dispatcher: nkruntime.MatchDispatcher, tick: number, state: nkruntime.MatchState, presence: nkruntime.Presence, metadata: {[key: string]: any}) {
    const gameState = state as GameState;
    if (gameState.players.length >= 2) {
        logger.debug('Match is full');
        return { state: gameState, accept: false, rejectReason: 'Match is full' };
    }
    return { state: gameState, accept: true };
}

let matchJoin: nkruntime.MatchJoinFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, dispatcher: nkruntime.MatchDispatcher, tick: number, state: nkruntime.MatchState, presences: nkruntime.Presence[]) {
    const gameState = state as GameState;
    
    for (const presence of presences) {
        if (!gameState.players.find(p => p.userId === presence.userId)) {
            gameState.players.push(presence);
            gameState.marks[presence.userId] = gameState.players.length === 1 ? 1 : 2;
        }
    }

    if (gameState.players.length === 2 && gameState.status === 'waiting') {
        gameState.status = 'playing';
        gameState.board = Array(9).fill(null);
        gameState.currentTurn = 1;
        gameState.winner = undefined;
        gameState.winningLine = undefined;
    }

    dispatcher.broadcastMessage(OP_CODES.UPDATE, JSON.stringify(gameState));
    return { state: gameState };
}

let matchLeave: nkruntime.MatchLeaveFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, dispatcher: nkruntime.MatchDispatcher, tick: number, state: nkruntime.MatchState, presences: nkruntime.Presence[]) {
    const gameState = state as GameState;

    for (const presence of presences) {
        gameState.players = gameState.players.filter(p => p.userId !== presence.userId);
        delete gameState.marks[presence.userId];
    }
    
    if (gameState.status === 'playing') {
        gameState.status = 'finished';
        if (gameState.players.length === 1) {
            gameState.winner = gameState.marks[gameState.players[0].userId];
        }
        dispatcher.broadcastMessage(OP_CODES.UPDATE, JSON.stringify(gameState));
    } else if (gameState.players.length === 0) {
        return null;
    }

    return { state: gameState };
}

let matchLoop: nkruntime.MatchLoopFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, dispatcher: nkruntime.MatchDispatcher, tick: number, state: nkruntime.MatchState, messages: nkruntime.MatchMessage[]) {
    const gameState = state as GameState;

    if (gameState.status !== 'playing') {
        return { state: gameState };
    }

    for (const message of messages) {
        if (message.opCode === OP_CODES.MOVE) {
            const mark = gameState.marks[message.sender.userId];
            if (mark !== gameState.currentTurn) {
                dispatcher.broadcastMessage(OP_CODES.REJECTED, JSON.stringify({ error: 'Not your turn' }), [message.sender]);
                continue;
            }

            const data = JSON.parse(nk.binaryToString(message.data));
            const position = data.position;

            if (position < 0 || position > 8 || gameState.board[position] !== null) {
                dispatcher.broadcastMessage(OP_CODES.REJECTED, JSON.stringify({ error: 'Invalid move' }), [message.sender]);
                continue;
            }

            gameState.board[position] = mark;
            
            const winRes = checkWinner(gameState.board);
            if (winRes.winner) {
                gameState.status = 'finished';
                gameState.winner = winRes.winner;
                gameState.winningLine = winRes.line;
            } else if (checkDraw(gameState.board)) {
                gameState.status = 'finished';
                gameState.winner = 'draw';
            } else {
                gameState.currentTurn = mark === 1 ? 2 : 1;
            }

            dispatcher.broadcastMessage(OP_CODES.UPDATE, JSON.stringify(gameState));
        }
    }

    return { state: gameState };
}

let matchTerminate: nkruntime.MatchTerminateFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, dispatcher: nkruntime.MatchDispatcher, tick: number, state: nkruntime.MatchState, graceSeconds: number) {
    return { state: state as GameState };
}

let matchSignal: nkruntime.MatchSignalFunction<GameState> = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, dispatcher: nkruntime.MatchDispatcher, tick: number, state: nkruntime.MatchState, data: string) {
    return { state: state as GameState, data };
}
