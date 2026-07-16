/* ============================================
   DIE TRYING - Player Model
   ============================================ */

class Player {
    /**
     * @param {number} id - Seat index (0-3)
     * @param {string} name - Display name
     * @param {boolean} isAI - Whether this player is AI controlled
     * @param {string} aiDifficulty - 'easy' | 'medium' | 'hard'
     */
    constructor(id, name, isAI = false, aiDifficulty = null) {
        this.id = id;
        this.name = name;
        this.lives = GAME_CONSTANTS.STARTING_LIVES;
        this.maxLives = GAME_CONSTANTS.MAX_LIVES;
        this.hand = [];
        this.isAI = isAI;
        this.aiDifficulty = aiDifficulty;
        this.isDead = false;
        this.isGhost = false; // For Graveyard Pact mode (future)

        // Status effects
        this.statusEffects = {
            shield: false,
            jammed: false,
            skipped: false
        };

        // Stats tracking
        this.stats = {
            livesLost: 0,
            livesGained: 0,
            cardsPlayed: 0,
            shotsFired: 0,
            blankCombos: 0
        };
    }

    /**
     * Check if player has a specific status effect
     * @param {string} effect - Effect name
     * @returns {boolean}
     */
    hasStatus(effect) {
        return this.statusEffects[effect] === true;
    }

    /**
     * Add a status effect
     * @param {string} effect - Effect name
     */
    addStatus(effect) {
        this.statusEffects[effect] = true;
    }

    /**
     * Remove a status effect
     * @param {string} effect - Effect name
     */
    removeStatus(effect) {
        this.statusEffects[effect] = false;
    }

    /**
     * Clear all status effects
     */
    clearStatusEffects() {
        this.statusEffects.shield = false;
        this.statusEffects.jammed = false;
        this.statusEffects.skipped = false;
    }

    /**
     * Take damage (lose 1 life)
     * @returns {boolean} true if player died
     */
    takeDamage() {
        // Check shield first
        if (this.statusEffects.shield) {
            this.statusEffects.shield = false;
            return false; // Shield absorbed the damage
        }

        this.lives = Math.max(0, this.lives - 1);
        this.stats.livesLost++;

        if (this.lives <= 0) {
            this.isDead = true;
            return true;
        }
        return false;
    }

    /**
     * Heal (gain 1 life, up to max)
     * @returns {boolean} true if heal was applied
     */
    heal() {
        if (this.lives >= this.maxLives) return false;
        this.lives = Math.min(this.maxLives, this.lives + 1);
        this.stats.livesGained++;
        return true;
    }

    /**
     * Add a card to hand
     * @param {Card} card
     * @returns {boolean} true if card was added
     */
    addCard(card) {
        if (this.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) return false;
        this.hand.push(card);
        return true;
    }

    /**
     * Remove a card from hand by index
     * @param {number} index
     * @returns {Card|null} The removed card, or null
     */
    removeCard(index) {
        if (index < 0 || index >= this.hand.length) return null;
        return this.hand.splice(index, 1)[0];
    }

    /**
     * Get card count
     * @returns {number}
     */
    getCardCount() {
        return this.hand.length;
    }

    /**
     * Reset player for new game
     */
    reset() {
        this.lives = GAME_CONSTANTS.STARTING_LIVES;
        this.hand = [];
        this.isDead = false;
        this.isGhost = false;
        this.clearStatusEffects();
        this.stats = {
            livesLost: 0,
            livesGained: 0,
            cardsPlayed: 0,
            shotsFired: 0,
            blankCombos: 0
        };
    }

    /**
     * Serialize for network (future use)
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            lives: this.lives,
            maxLives: this.maxLives,
            handCount: this.hand.length,
            isAI: this.isAI,
            isDead: this.isDead,
            isGhost: this.isGhost,
            statusEffects: { ...this.statusEffects }
        };
    }
}
