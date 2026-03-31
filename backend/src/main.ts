function rpcFindMatch(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
    const limit = 10;
    const isAuthoritative = true;
    const minSize = 1;
    const maxSize = 1;
    const query = "+label:tic-tac-toe"; 

    let matchIds = nk.matchList(limit, isAuthoritative, 'tic-tac-toe', minSize, maxSize, query);

    let matchId: string;
    if (matchIds && matchIds.length > 0) {
        matchId = matchIds[0].matchId;
    } else {
        matchId = nk.matchCreate('tic-tac-toe', { });
    }

    const response = { matchId };
    return JSON.stringify(response);
}

let InitModule: nkruntime.InitModule = function(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, initializer: nkruntime.Initializer) {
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
