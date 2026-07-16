/* ============================================
   DIE TRYING - Game State Model
   ============================================ */

class GameState {
    constructor() {
        this.players = [];
        this.cylinder = new GunCylinder();
        this.deck = [];
        this.discardPile = [];
        this.currentPlayerIndex = 0;
        this.phase = GAME_CONSTANTS.PHASE_DRAW;
        this.turnNumber = 0;
        this.mode = GAME_CONSTANTS.MODE_FFA;
        this.winner = null;
        this.cardPlayedThisTurn = false;
        this.comboTriggered = false;
        this.gameStarted = false;
    }

    /**
     * Initialize a new game
     * @param {string} mode - Game mode
     * @param {string} aiDifficulty - AI difficulty level
     */
    init(mode = GAME_CONSTANTS.MODE_FFA, aiDifficulty = GAME_CONSTANTS.AI_MEDIUM) {
        this.mode = mode;
        this.turnNumber = 0;
        this.phase = GAME_CONSTANTS.PHASE_DRAW;
        this.winner = null;
        this.cardPlayedThisTurn = false;
        this.comboTriggered = false;
        this.discardPile = [];

        // Create players
        this.players = [
            new Player(0, 'You', false),
            new Player(1, 'AI Bot 1', true, aiDifficulty),
            new Player(2, 'AI Bot 2', true, aiDifficulty),
            new Player(3, 'AI Bot 3', true, aiDifficulty)
        ];

        // Create and shuffle deck
        this.deck = createDeck();

        // Load cylinder
        this.cylinder.load();

        // Deal initial cards
        this.players.forEach(player => {
            for (let i = 0; i < GAME_CONSTANTS.STARTING_HAND_SIZE; i++) {
                this.drawCard(player.id);
            }
        });

        this.currentPlayerIndex = 0;
        this.gameStarted = true;

        eventBus.emit(GAME_CONSTANTS.EVENT_GAME_START, {
            playerCount: this.players.length,
            mode: this.mode
        });
    }

    /**
     * Draw a card from the deck for a player
     * @param {number} playerIndex
     * @returns {Card|null} Drawn card or null if deck empty
     */
    drawCard(playerIndex) {
        const player = this.players[playerIndex];
        if (!player || player.isDead) return null;

        if (this.deck.length === 0) {
            // Reshuffle discard pile into deck
            this.deck = shuffleArray(this.discardPile);
            this.discardPile = [];
        }

        if (this.deck.length === 0) return null;

        const card = this.deck.pop();
        const added = player.addCard(card);
        
        if (!added) {
            // Hand is full, discard the card
            this.discardPile.push(card);
            return null;
        }

        return card;
    }

    /**
     * Play a card from a player's hand
     * @param {number} playerIndex
     * @param {number} cardIndex
     * @param {number} targetIndex
     * @returns {object} Result
     */
    playCard(playerIndex, cardIndex, targetIndex) {
        const player = this.players[playerIndex];
        if (!player || player.isDead) {
            return { success: false, message: 'Invalid player' };
        }

        if (this.cardPlayedThisTurn) {
            return { success: false, message: 'Already played a card this turn!' };
        }

        const card = player.removeCard(cardIndex);
        if (!card) {
            return { success: false, message: 'Invalid card' };
        }

        // Execute card effect
        const result = card.execute(this, playerIndex, targetIndex);
        
        if (result.success) {
            this.cardPlayedThisTurn = true;
            player.stats.cardsPlayed++;
            this.discardPile.push(card);

            eventBus.emit(GAME_CONSTANTS.EVENT_CARD_PLAYED, {
                playerIndex,
                card: card,
                targetIndex,
                result
            });
        } else {
            // Card failed, return it to hand
            player.addCard(card);
        }

        return result;
    }

    /**
     * Get the current player
     * @returns {Player|null}
     */
    getCurrentPlayer() {
        if (this.currentPlayerIndex < 0 || this.currentPlayerIndex >= this.players.length) {
            return null;
        }
        return this.players[this.currentPlayerIndex];
    }

    /**
     * Get next alive player index
     * @param {number} fromIndex - Starting index
     * @returns {number} Next alive player index
     */
    getNextAlivePlayer(fromIndex) {
        const count = this.players.length;
        for (let i = 1; i <= count; i++) {
            const idx = (fromIndex + i) % count;
            if (!this.players[idx].isDead) {
                return idx;
            }
        }
        return fromIndex; // Should not happen if game is still going
    }

    /**
     * Advance to next turn
     */
    nextTurn() {
        this.cardPlayedThisTurn = false;
        this.comboTriggered = false;
        this.turnNumber++;

        // Find next alive player
        this.currentPlayerIndex = this.getNextAlivePlayer(this.currentPlayerIndex);
        
        // Check if the new current player is skipped
        const player = this.getCurrentPlayer();
        if (player && player.statusEffects.skipped) {
            player.removeStatus(GAME_CONSTANTS.STATUS_SKIPPED);
            // Skip this player, go to next
            this.currentPlayerIndex = this.getNextAlivePlayer(this.currentPlayerIndex);
        }

        eventBus.emit(GAME_CONSTANTS.EVENT_TURN_START, {
            playerIndex: this.currentPlayerIndex,
            turnNumber: this.turnNumber
        });
    }

    /**
     * Check if game is over
     * @returns {object|null} Winner info or null
     */
    checkWinCondition() {
        return WinCondition.check(this);
    }

    /**
     * Serialize for network (future use)
     */
    toJSON() {
        return {
            players: this.players.map(p => p.toJSON()),
            cylinder: {
                chambersRemaining: this.cylinder.totalChambers - this.cylinder.currentIndex,
                livesRemaining: this.cylinder.remainingLives,
                totalChambers: this.cylinder.totalChambers
            },
            currentPlayerIndex: this.currentPlayerIndex,
            phase: this.phase,
            turnNumber: this.turnNumber,
            mode: this.mode,
            winner: this.winner,
            deckSize: this.deck.length
        };
    }
}
