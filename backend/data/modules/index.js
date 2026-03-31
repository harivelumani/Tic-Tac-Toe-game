"use strict";
/// <reference path="../node_modules/nakama-runtime/index.d.ts" />
var OP_CODES = {
    MOVE: 1,
    UPDATE: 2,
    REJECTED: 3,
};
var INITIAL_STATE = {
    board: Array(9).fill(null),
    players: [],
    marks: {},
    currentTurn: 1,
    status: 'waiting'
};
var WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6] // Diagonals
];
function checkWinner(board) {
    for (var _i = 0, WINNING_COMBINATIONS_1 = WINNING_COMBINATIONS; _i < WINNING_COMBINATIONS_1.length; _i++) {
        var _a = WINNING_COMBINATIONS_1[_i], a = _a[0], b = _a[1], c = _a[2];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a], line: [a, b, c] };
        }
    }
    return { winner: null };
}
function checkDraw(board) {
    return board.every(function (cell) { return cell !== null; });
}
var matchInit = function (ctx, logger, nk, params) {
    logger.debug('Match initialized');
    return {
        state: INITIAL_STATE,
        tickRate: 10,
        label: 'tic-tac-toe'
    };
};
var matchJoinAttempt = function (ctx, logger, nk, dispatcher, tick, state, presence, metadata) {
    var gameState = state;
    if (gameState.players.length >= 2) {
        logger.debug('Match is full');
        return { state: gameState, accept: false, rejectReason: 'Match is full' };
    }
    return { state: gameState, accept: true };
};
var matchJoin = function (ctx, logger, nk, dispatcher, tick, state, presences) {
    var gameState = state;
    var _loop_1 = function (presence) {
        if (!gameState.players.find(function (p) { return p.userId === presence.userId; })) {
            gameState.players.push(presence);
            gameState.marks[presence.userId] = gameState.players.length === 1 ? 1 : 2;
        }
    };
    for (var _i = 0, presences_1 = presences; _i < presences_1.length; _i++) {
        var presence = presences_1[_i];
        _loop_1(presence);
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
};
var matchLeave = function (ctx, logger, nk, dispatcher, tick, state, presences) {
    var gameState = state;
    var _loop_2 = function (presence) {
        gameState.players = gameState.players.filter(function (p) { return p.userId !== presence.userId; });
        delete gameState.marks[presence.userId];
    };
    for (var _i = 0, presences_2 = presences; _i < presences_2.length; _i++) {
        var presence = presences_2[_i];
        _loop_2(presence);
    }
    if (gameState.status === 'playing') {
        gameState.status = 'finished';
        if (gameState.players.length === 1) {
            gameState.winner = gameState.marks[gameState.players[0].userId];
        }
        dispatcher.broadcastMessage(OP_CODES.UPDATE, JSON.stringify(gameState));
    }
    else if (gameState.players.length === 0) {
        return null;
    }
    return { state: gameState };
};
var matchLoop = function (ctx, logger, nk, dispatcher, tick, state, messages) {
    var gameState = state;
    if (gameState.status !== 'playing') {
        return { state: gameState };
    }
    for (var _i = 0, messages_1 = messages; _i < messages_1.length; _i++) {
        var message = messages_1[_i];
        if (message.opCode === OP_CODES.MOVE) {
            var mark = gameState.marks[message.sender.userId];
            if (mark !== gameState.currentTurn) {
                dispatcher.broadcastMessage(OP_CODES.REJECTED, JSON.stringify({ error: 'Not your turn' }), [message.sender]);
                continue;
            }
            var data = JSON.parse(nk.binaryToString(message.data));
            var position = data.position;
            if (position < 0 || position > 8 || gameState.board[position] !== null) {
                dispatcher.broadcastMessage(OP_CODES.REJECTED, JSON.stringify({ error: 'Invalid move' }), [message.sender]);
                continue;
            }
            gameState.board[position] = mark;
            var winRes = checkWinner(gameState.board);
            if (winRes.winner) {
                gameState.status = 'finished';
                gameState.winner = winRes.winner;
                gameState.winningLine = winRes.line;
            }
            else if (checkDraw(gameState.board)) {
                gameState.status = 'finished';
                gameState.winner = 'draw';
            }
            else {
                gameState.currentTurn = mark === 1 ? 2 : 1;
            }
            dispatcher.broadcastMessage(OP_CODES.UPDATE, JSON.stringify(gameState));
        }
    }
    return { state: gameState };
};
var matchTerminate = function (ctx, logger, nk, dispatcher, tick, state, graceSeconds) {
    return { state: state };
};
var matchSignal = function (ctx, logger, nk, dispatcher, tick, state, data) {
    return { state: state, data: data };
};
function rpcFindMatch(ctx, logger, nk, payload) {
    var limit = 10;
    var isAuthoritative = true;
    var minSize = 1;
    var maxSize = 1;
    var query = "+label:tic-tac-toe";
    var matchIds = nk.matchList(limit, isAuthoritative, 'tic-tac-toe', minSize, maxSize, query);
    var matchId;
    if (matchIds && matchIds.length > 0) {
        matchId = matchIds[0].matchId;
    }
    else {
        matchId = nk.matchCreate('tic-tac-toe', {});
    }
    var response = { matchId: matchId };
    return JSON.stringify(response);
}
var InitModule = function (ctx, logger, nk, initializer) {
    logger.info('Hello from Tic-Tac-Toe backend module');
    initializer.registerMatch('tic-tac-toe', {
        matchInit: matchInit,
        matchJoinAttempt: matchJoinAttempt,
        matchJoin: matchJoin,
        matchLeave: matchLeave,
        matchLoop: matchLoop,
        matchTerminate: matchTerminate,
        matchSignal: matchSignal
    });
    initializer.registerRpc('find_match', rpcFindMatch);
};
