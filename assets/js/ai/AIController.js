/* ============================================
   DIE TRYING - AI Controller (3 Tiers)
   ============================================ */

class AIController {
    /**
     * @param {GameState} gameState
     */
    constructor(gameState) {
        this.gameState = gameState;
    }

    /**
     * Decide whether to play a card and which one
     * @param {Player} player
     * @returns {object|null} { cardIndex, targetIndex } or null to skip
     */
    decideCard(player) {
        if (player.hand.length === 0) return null;

        switch (player.aiDifficulty) {
            case GAME_CONSTANTS.AI_EASY:
                return this._decideCardEasy(player);
            case GAME_CONSTANTS.AI_MEDIUM:
                return this._decideCardMedium(player);
            case GAME_CONSTANTS.AI_HARD:
                return this._decideCardHard(player);
            default:
                return this._decideCardMedium(player);
        }
    }

    /**
     * Decide shoot target
     * @param {Player} player
     * @returns {object} { target: 'self' | number }
     */
    decideShoot(player) {
        switch (player.aiDifficulty) {
            case GAME_CONSTANTS.AI_EASY:
                return this._decideShootEasy(player);
            case GAME_CONSTANTS.AI_MEDIUM:
                return this._decideShootMedium(player);
            case GAME_CONSTANTS.AI_HARD:
                return this._decideShootHard(player);
            default:
                return this._decideShootMedium(player);
        }
    }

    // ============================================
    // EASY AI - Random decisions
    // ============================================

    _decideCardEasy(player) {
        // 40% chance to play a random card
        if (Math.random() > 0.4) return null;

        const cardIndex = Math.floor(Math.random() * player.hand.length);
        const card = player.hand[cardIndex];
        
        if (card.requiresTarget()) {
            const targets = card.getValidTargets(this.gameState, player.id);
            if (targets.length === 0) return null;
            const targetIndex = targets[Math.floor(Math.random() * targets.length)];
            return { cardIndex, targetIndex };
        }
        
        return { cardIndex, targetIndex: player.id };
    }

    _decideShootEasy(player) {
        // 30% self, 70% random opponent
        if (Math.random() < 0.3) {
            return { target: 'self' };
        }
        
        const opponents = this.gameState.players
            .map((p, i) => ({ p, i }))
            .filter(({ p, i }) => !p.isDead && i !== player.id);
        
        if (opponents.length === 0) return { target: 'self' };
        const target = opponents[Math.floor(Math.random() * opponents.length)];
        return { target: target.i };
    }

    // ============================================
    // MEDIUM AI - Balanced decisions
    // ============================================

    _decideCardMedium(player) {
        // 60% chance to play a card
        if (Math.random() > 0.6) return null;

        // Prioritize: Transfusion > X-Ray > Cylinder Spin > Heal > others
        const priority = [
            GAME_CONSTANTS.CARD_TRANSFUSION,
            GAME_CONSTANTS.CARD_XRAY_VISION,
            GAME_CONSTANTS.CARD_CYLINDER_SPIN,
            GAME_CONSTANTS.CARD_FORCED_THERAPY,
            GAME_CONSTANTS.CARD_FORCED_SKIP,
            GAME_CONSTANTS.CARD_BARREL_JAM,
            GAME_CONSTANTS.CARD_KEVLAR_VEST,
            GAME_CONSTANTS.CARD_FATE_SWAP
        ];

        for (const cardType of priority) {
            const idx = player.hand.findIndex(c => c.id === cardType);
            if (idx !== -1) {
                const card = player.hand[idx];
                if (card.requiresTarget()) {
                    const targets = card.getValidTargets(this.gameState, player.id);
                    if (targets.length === 0) continue;
                    
                    // For heal/shield, target the player with lowest lives
                    if (cardType === GAME_CONSTANTS.CARD_FORCED_THERAPY || 
                        cardType === GAME_CONSTANTS.CARD_KEVLAR_VEST) {
                        const sorted = targets.sort((a, b) => 
                            this.gameState.players[a].lives - this.gameState.players[b].lives
                        );
                        return { cardIndex: idx, targetIndex: sorted[0] };
                    }
                    
                    const targetIndex = targets[Math.floor(Math.random() * targets.length)];
                    return { cardIndex: idx, targetIndex };
                }
                return { cardIndex: idx, targetIndex: player.id };
            }
        }

        return null;
    }

    _decideShootMedium(player) {
        // 50% self, 50% opponent
        if (Math.random() < 0.5) {
            return { target: 'self' };
        }
        
        const opponents = this.gameState.players
            .map((p, i) => ({ p, i }))
            .filter(({ p, i }) => !p.isDead && i !== player.id);
        
        if (opponents.length === 0) return { target: 'self' };
        
        // Prefer shooting the player with most lives (to avoid helping them)
        const target = opponents.sort((a, b) => b.p.lives - a.p.lives)[0];
        return { target: target.i };
    }

    // ============================================
    // HARD AI - Tactical decisions
    // ============================================

    _decideCardHard(player) {
        // 80% chance to play a card
        if (Math.random() > 0.8) return null;

        const cylinderInfo = this.gameState.cylinder.getInfo();
        const liveOdds = cylinderInfo.livesRemaining / Math.max(1, cylinderInfo.chambersRemaining);

        // Priority-based card selection
        const decisions = [];

        // 1. X-Ray Vision - use if odds are uncertain
        const xrayIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_XRAY_VISION);
        if (xrayIdx !== -1) {
            decisions.push({ cardIndex: xrayIdx, targetIndex: player.id, priority: 90 });
        }

        // 2. Transfusion - use when at 2+ lives to accelerate death
        if (player.lives >= 2) {
            const transIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_TRANSFUSION);
            if (transIdx !== -1) {
                const targets = player.hand[transIdx].getValidTargets(this.gameState, player.id);
                if (targets.length > 0) {
                    // Target the player closest to death (lowest lives)
                    const target = targets.sort((a, b) => 
                        this.gameState.players[a].lives - this.gameState.players[b].lives
                    )[0];
                    decisions.push({ cardIndex: transIdx, targetIndex: target, priority: 85 });
                }
            }
        }

        // 3. Cylinder Spin - use when odds are bad for self
        if (liveOdds > 0.5) {
            const spinIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_CYLINDER_SPIN);
            if (spinIdx !== -1) {
                decisions.push({ cardIndex: spinIdx, targetIndex: player.id, priority: 75 });
            }
        }

        // 4. Forced Therapy - heal enemy closest to death
        const healIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_FORCED_THERAPY);
        if (healIdx !== -1) {
            const targets = player.hand[healIdx].getValidTargets(this.gameState, player.id);
            const lowLifeTargets = targets.filter(t => this.gameState.players[t].lives <= 2);
            if (lowLifeTargets.length > 0) {
                const target = lowLifeTargets.sort((a, b) => 
                    this.gameState.players[a].lives - this.gameState.players[b].lives
                )[0];
                decisions.push({ cardIndex: healIdx, targetIndex: target, priority: 80 });
            }
        }

        // 5. Kevlar Vest - shield enemy closest to death
        const shieldIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_KEVLAR_VEST);
        if (shieldIdx !== -1) {
            const targets = player.hand[shieldIdx].getValidTargets(this.gameState, player.id);
            const lowLifeTargets = targets.filter(t => 
                this.gameState.players[t].lives <= 2 && 
                !this.gameState.players[t].statusEffects.shield
            );
            if (lowLifeTargets.length > 0) {
                const target = lowLifeTargets.sort((a, b) => 
                    this.gameState.players[a].lives - this.gameState.players[b].lives
                )[0];
                decisions.push({ cardIndex: shieldIdx, targetIndex: target, priority: 70 });
            }
        }

        // 6. Forced Skip / Barrel Jam - use on the player who's closest to death
        const skipIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_FORCED_SKIP);
        if (skipIdx !== -1) {
            const targets = player.hand[skipIdx].getValidTargets(this.gameState, player.id);
            const aliveTargets = targets.filter(t => !this.gameState.players[t].statusEffects.skipped);
            if (aliveTargets.length > 0) {
                const target = aliveTargets.sort((a, b) => 
                    this.gameState.players[a].lives - this.gameState.players[b].lives
                )[0];
                decisions.push({ cardIndex: skipIdx, targetIndex: target, priority: 65 });
            }
        }

        const jamIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_BARREL_JAM);
        if (jamIdx !== -1) {
            const targets = player.hand[jamIdx].getValidTargets(this.gameState, player.id);
            const aliveTargets = targets.filter(t => !this.gameState.players[t].statusEffects.jammed);
            if (aliveTargets.length > 0) {
                const target = aliveTargets.sort((a, b) => 
                    this.gameState.players[a].lives - this.gameState.players[b].lives
                )[0];
                decisions.push({ cardIndex: jamIdx, targetIndex: target, priority: 60 });
            }
        }

        // 7. Fate Swap - swap with player who has more cards
        const swapIdx = player.hand.findIndex(c => c.id === GAME_CONSTANTS.CARD_FATE_SWAP);
        if (swapIdx !== -1) {
            const targets = player.hand[swapIdx].getValidTargets(this.gameState, player.id);
            const richerTargets = targets.filter(t => this.gameState.players[t].hand.length > player.hand.length);
            if (richerTargets.length > 0) {
                const target = richerTargets.sort((a, b) => 
                    this.gameState.players[b].hand.length - this.gameState.players[a].hand.length
                )[0];
                decisions.push({ cardIndex: swapIdx, targetIndex: target, priority: 55 });
            }
        }

        // Pick highest priority decision
        if (decisions.length > 0) {
            decisions.sort((a, b) => b.priority - a.priority);
            return decisions[0];
        }

        return null;
    }

    _decideShootHard(player) {
        const cylinderInfo = this.gameState.cylinder.getInfo();
        const liveOdds = cylinderInfo.livesRemaining / Math.max(1, cylinderInfo.chambersRemaining);

        // Check if we have X-Ray info (simulated - AI "remembers" if odds are good)
        // If odds are >= 50%, shoot self
        if (liveOdds >= 0.5) {
            return { target: 'self' };
        }

        // If odds are low, shoot opponent for combo chance
        const opponents = this.gameState.players
            .map((p, i) => ({ p, i }))
            .filter(({ p, i }) => !p.isDead && i !== player.id);

        if (opponents.length > 0) {
            // Shoot the player with most lives (least likely to win soon)
            const target = opponents.sort((a, b) => b.p.lives - a.p.lives)[0];
            return { target: target.i };
        }

        return { target: 'self' };
    }
}
