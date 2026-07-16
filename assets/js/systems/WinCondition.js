/* ============================================
   DIE TRYING - Win Condition System
   ============================================ */

class WinCondition {
    /**
     * Check if there's a winner
     * @param {GameState} gameState
     * @returns {object|null} Winner info or null
     */
    static check(gameState) {
        switch (gameState.mode) {
            case GAME_CONSTANTS.MODE_FFA:
                return this._checkFFA(gameState);
            case GAME_CONSTANTS.MODE_SUDDEN_DEATH:
                return this._checkSuddenDeath(gameState);
            case GAME_CONSTANTS.MODE_GRAVEYARD_PACT:
                return this._checkGraveyardPact(gameState);
            default:
                return this._checkFFA(gameState);
        }
    }

    /**
     * Free For All: First player to reach 0 lives wins
     */
    static _checkFFA(gameState) {
        const deadPlayers = gameState.players.filter(p => p.isDead);
        
        if (deadPlayers.length > 0) {
            // First dead player wins
            const winner = deadPlayers[0];
            return {
                winner: winner,
                winnerIndex: winner.id,
                message: `${winner.name} reached 0 lives and WINS!`,
                type: 'ffa'
            };
        }

        return null;
    }

    /**
     * Sudden Death Co-op (2v2): First team to have a player die wins
     */
    static _checkSuddenDeath(gameState) {
        const deadPlayers = gameState.players.filter(p => p.isDead);
        
        if (deadPlayers.length > 0) {
            const deadPlayer = deadPlayers[0];
            // Team A: players 0,2 | Team B: players 1,3
            const isTeamA = deadPlayer.id % 2 === 0;
            const teamName = isTeamA ? 'Team A' : 'Team B';
            const teamPlayers = gameState.players.filter(p => (p.id % 2 === 0) === isTeamA);
            
            return {
                winner: teamPlayers,
                winnerIndex: deadPlayer.id,
                message: `${teamName} wins! ${deadPlayer.name} died first!`,
                type: 'sudden_death',
                team: isTeamA ? 'A' : 'B'
            };
        }

        return null;
    }

    /**
     * Graveyard Pact (2v2): Both players on a team must die
     */
    static _checkGraveyardPact(gameState) {
        // Team A: players 0,2 | Team B: players 1,3
        const teamADead = gameState.players[0].isDead && gameState.players[2].isDead;
        const teamBDead = gameState.players[1].isDead && gameState.players[3].isDead;

        if (teamADead) {
            return {
                winner: [gameState.players[0], gameState.players[2]],
                message: 'Team A wins! Both members have passed on!',
                type: 'graveyard_pact',
                team: 'A'
            };
        }

        if (teamBDead) {
            return {
                winner: [gameState.players[1], gameState.players[3]],
                message: 'Team B wins! Both members have passed on!',
                type: 'graveyard_pact',
                team: 'B'
            };
        }

        return null;
    }

    /**
     * Check if a specific player has won (reached 0 lives)
     * @param {Player} player
     * @returns {boolean}
     */
    static hasPlayerWon(player) {
        return player.isDead;
    }

    /**
     * Get remaining alive players count
     * @param {GameState} gameState
     * @returns {number}
     */
    static getAliveCount(gameState) {
        return gameState.players.filter(p => !p.isDead).length;
    }

    /**
     * Get players sorted by lives (ascending - closest to death first)
     * @param {GameState} gameState
     * @returns {Player[]}
     */
    static getPlayersByDeathProximity(gameState) {
        return [...gameState.players]
            .filter(p => !p.isDead)
            .sort((a, b) => a.lives - b.lives);
    }
}
