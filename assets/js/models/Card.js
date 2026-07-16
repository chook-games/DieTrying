/* ============================================
   DIE TRYING - Card Model & Definitions
   ============================================ */

class Card {
    /**
     * @param {string} id - Card type identifier
     */
    constructor(id) {
        const def = Card.DEFINITIONS[id];
        if (!def) {
            throw new Error(`Unknown card type: ${id}`);
        }
        this.id = id;
        this.name = def.name;
        this.emoji = def.emoji;
        this.description = def.description;
        this.type = def.type; // 'life' | 'heal' | 'shield' | 'sabotage' | 'info' | 'swap'
        this.targetType = def.targetType; // 'self' | 'opponent' | 'any' | 'all'
        this.effect = def.effect;
    }

    /**
     * Execute card effect
     * @param {GameState} gameState
     * @param {number} casterIndex
     * @param {number} targetIndex
     * @returns {object} Result of card execution
     */
    execute(gameState, casterIndex, targetIndex) {
        return this.effect(gameState, casterIndex, targetIndex);
    }

    /**
     * Check if this card requires a target
     * @returns {boolean}
     */
    requiresTarget() {
        return this.targetType === 'opponent' || this.targetType === 'any';
    }

    /**
     * Get valid targets for this card
     * @param {GameState} gameState
     * @param {number} casterIndex
     * @returns {number[]} Array of valid player indices
     */
    getValidTargets(gameState, casterIndex) {
        const players = gameState.players;
        const alivePlayers = players
            .map((p, i) => ({ p, i }))
            .filter(({ p, i }) => !p.isDead && i !== casterIndex);

        switch (this.targetType) {
            case 'self':
                return [casterIndex];
            case 'opponent':
                return alivePlayers.map(({ i }) => i);
            case 'any':
                return [casterIndex, ...alivePlayers.map(({ i }) => i)];
            case 'all':
                return alivePlayers.map(({ i }) => i);
            default:
                return [];
        }
    }
}

// ============================================
// Card Definitions
// ============================================

Card.DEFINITIONS = {
    [GAME_CONSTANTS.CARD_TRANSFUSION]: {
        name: 'Transfusion',
        emoji: '💉',
        description: 'Give 1 life to opponent',
        type: 'life',
        targetType: 'opponent',
        effect: (gs, caster, target) => {
            const casterPlayer = gs.players[caster];
            const targetPlayer = gs.players[target];
            
            if (casterPlayer.lives <= 1) {
                return { success: false, message: 'Not enough lives to give!' };
            }
            
            casterPlayer.lives--;
            casterPlayer.stats.livesLost++;
            targetPlayer.heal();
            
            return { 
                success: true, 
                message: `${casterPlayer.name} gave 1 life to ${targetPlayer.name}!`,
                casterLostLife: true,
                targetGainedLife: true
            };
        }
    },

    [GAME_CONSTANTS.CARD_FORCED_THERAPY]: {
        name: 'Forced Therapy',
        emoji: '🏥',
        description: 'Force-heal opponent +1',
        type: 'heal',
        targetType: 'opponent',
        effect: (gs, caster, target) => {
            const targetPlayer = gs.players[target];
            const healed = targetPlayer.heal();
            
            return {
                success: healed,
                message: healed 
                    ? `${targetPlayer.name} was force-healed!` 
                    : `${targetPlayer.name} is already at max lives!`,
                targetGainedLife: healed
            };
        }
    },

    [GAME_CONSTANTS.CARD_KEVLAR_VEST]: {
        name: 'Kevlar Vest',
        emoji: '🛡️',
        description: 'Give shield to opponent',
        type: 'shield',
        targetType: 'opponent',
        effect: (gs, caster, target) => {
            const targetPlayer = gs.players[target];
            
            if (targetPlayer.statusEffects.shield) {
                return { success: false, message: `${targetPlayer.name} already has a shield!` };
            }
            
            targetPlayer.addStatus(GAME_CONSTANTS.STATUS_SHIELD);
            return {
                success: true,
                message: `${targetPlayer.name} got a Kevlar Vest!`,
                targetShielded: true
            };
        }
    },

    [GAME_CONSTANTS.CARD_BARREL_JAM]: {
        name: 'Barrel Jam',
        emoji: '🔧',
        description: 'Jam opponent\'s gun',
        type: 'sabotage',
        targetType: 'opponent',
        effect: (gs, caster, target) => {
            const targetPlayer = gs.players[target];
            
            if (targetPlayer.statusEffects.jammed) {
                return { success: false, message: `${targetPlayer.name} is already jammed!` };
            }
            
            targetPlayer.addStatus(GAME_CONSTANTS.STATUS_JAMMED);
            return {
                success: true,
                message: `${targetPlayer.name}'s gun is jammed!`,
                targetJammed: true
            };
        }
    },

    [GAME_CONSTANTS.CARD_FORCED_SKIP]: {
        name: 'Forced Skip',
        emoji: '⏭️',
        description: 'Skip opponent\'s turn',
        type: 'sabotage',
        targetType: 'opponent',
        effect: (gs, caster, target) => {
            const targetPlayer = gs.players[target];
            
            if (targetPlayer.statusEffects.skipped) {
                return { success: false, message: `${targetPlayer.name} is already skipped!` };
            }
            
            targetPlayer.addStatus(GAME_CONSTANTS.STATUS_SKIPPED);
            return {
                success: true,
                message: `${targetPlayer.name} will skip their next turn!`,
                targetSkipped: true
            };
        }
    },

    [GAME_CONSTANTS.CARD_XRAY_VISION]: {
        name: 'X-Ray Vision',
        emoji: '👁️',
        description: 'Reveal current chamber',
        type: 'info',
        targetType: 'self',
        effect: (gs, caster, target) => {
            const chamber = gs.cylinder.getCurrentChamber();
            const isLive = chamber.type === 'live';
            
            return {
                success: true,
                message: isLive ? '💀 Current chamber: LIVE!' : '💨 Current chamber: BLANK!',
                revealed: true,
                isLive: isLive
            };
        }
    },

    [GAME_CONSTANTS.CARD_CYLINDER_SPIN]: {
        name: 'Cylinder Spin',
        emoji: '🔄',
        description: 'Re-randomize cylinder',
        type: 'sabotage',
        targetType: 'self',
        effect: (gs, caster, target) => {
            gs.cylinder.spin();
            return {
                success: true,
                message: '💫 Cylinder has been re-randomized!',
                cylinderReset: true
            };
        }
    },

    [GAME_CONSTANTS.CARD_FATE_SWAP]: {
        name: 'Fate Swap',
        emoji: '🔀',
        description: 'Swap hands with opponent',
        type: 'swap',
        targetType: 'opponent',
        effect: (gs, caster, target) => {
            const casterPlayer = gs.players[caster];
            const targetPlayer = gs.players[target];
            
            const tempHand = casterPlayer.hand;
            casterPlayer.hand = targetPlayer.hand;
            targetPlayer.hand = tempHand;
            
            return {
                success: true,
                message: `🃏 Hands swapped between ${casterPlayer.name} and ${targetPlayer.name}!`,
                handsSwapped: true
            };
        }
    }
};

/**
 * Create the full deck of cards
 * @returns {Card[]} Shuffled deck
 */
function createDeck() {
    const deck = [];
    const cardTypes = Object.keys(Card.DEFINITIONS);
    
    cardTypes.forEach(type => {
        for (let i = 0; i < GAME_CONSTANTS.CARDS_PER_TYPE; i++) {
            deck.push(new Card(type));
        }
    });
    
    return shuffleArray(deck);
}

/**
 * Fisher-Yates shuffle
 * @param {Array} array
 * @returns {Array} Shuffled array
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
