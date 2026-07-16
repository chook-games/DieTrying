/* ============================================
   DIE TRYING - Card System
   ============================================ */

class CardSystem {
    /**
     * @param {GameState} gameState
     */
    constructor(gameState) {
        this.gameState = gameState;
    }

    /**
     * Draw a card for the current player
     * @returns {Card|null}
     */
    drawCard() {
        const player = this.gameState.getCurrentPlayer();
        if (!player) return null;

        const card = this.gameState.drawCard(player.id);
        if (card) {
            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `${player.name} drew a card`,
                type: 'info'
            });
        }
        return card;
    }

    /**
     * Play a card
     * @param {number} cardIndex - Index in player's hand
     * @param {number} targetIndex - Target player index
     * @returns {object} Result
     */
    playCard(cardIndex, targetIndex) {
        const player = this.gameState.getCurrentPlayer();
        if (!player) {
            return { success: false, message: 'Not your turn' };
        }

        if (cardIndex < 0 || cardIndex >= player.hand.length) {
            return { success: false, message: 'Invalid card index' };
        }

        const card = player.hand[cardIndex];
        
        // Validate target
        if (card.requiresTarget()) {
            if (targetIndex === undefined || targetIndex === null) {
                return { success: false, message: 'Card requires a target' };
            }
            const validTargets = card.getValidTargets(this.gameState, player.id);
            if (!validTargets.includes(targetIndex)) {
                return { success: false, message: 'Invalid target' };
            }
        } else {
            targetIndex = player.id; // Self-target for self-cards
        }

        return this.gameState.playCard(player.id, cardIndex, targetIndex);
    }

    /**
     * Get playable cards for current player
     * @returns {Array} Array of {index, card} objects
     */
    getPlayableCards() {
        const player = this.gameState.getCurrentPlayer();
        if (!player || player.isDead) return [];

        return player.hand
            .map((card, index) => ({ index, card }))
            .filter(({ card }) => {
                // Can always play if we haven't played this turn
                return !this.gameState.cardPlayedThisTurn;
            });
    }

    /**
     * Check if current player can play any card
     * @returns {boolean}
     */
    canPlayCard() {
        return !this.gameState.cardPlayedThisTurn && 
               this.gameState.getCurrentPlayer() && 
               this.gameState.getCurrentPlayer().hand.length > 0;
    }
}
