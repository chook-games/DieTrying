/* ============================================
   DIE TRYING - Turn Manager
   ============================================ */

class TurnManager {
    /**
     * @param {GameState} gameState
     * @param {CombatSystem} combatSystem
     * @param {CardSystem} cardSystem
     */
    constructor(gameState, combatSystem, cardSystem) {
        this.gameState = gameState;
        this.combatSystem = combatSystem;
        this.cardSystem = cardSystem;
        this.isProcessing = false;
    }

    /**
     * Start a new turn
     */
    startTurn() {
        if (this.isProcessing) return;
        this.isProcessing = true;

        const player = this.gameState.getCurrentPlayer();
        if (!player) {
            this.isProcessing = false;
            return;
        }

        // Set phase to draw
        this.gameState.phase = GAME_CONSTANTS.PHASE_DRAW;
        eventBus.emit(GAME_CONSTANTS.EVENT_PHASE_CHANGE, { phase: this.gameState.phase });

        // Draw a card
        this.cardSystem.drawCard();

        // Check if player is AI
        if (player.isAI) {
            this._handleAITurn(player);
        } else {
            // Human player - wait for input
            this.gameState.phase = GAME_CONSTANTS.PHASE_CARD;
            eventBus.emit(GAME_CONSTANTS.EVENT_PHASE_CHANGE, { phase: this.gameState.phase });
            this.isProcessing = false;
        }
    }

    /**
     * Handle AI turn logic
     * @param {Player} player
     */
    _handleAITurn(player) {
        this.gameState.phase = GAME_CONSTANTS.PHASE_CARD;
        eventBus.emit(GAME_CONSTANTS.EVENT_PHASE_CHANGE, { phase: this.gameState.phase });

        // AI thinks for a moment
        setTimeout(() => {
            // AI decides whether to play a card
            const aiController = new AIController(this.gameState);
            const cardDecision = aiController.decideCard(player);

            if (cardDecision) {
                const result = this.cardSystem.playCard(cardDecision.cardIndex, cardDecision.targetIndex);
                if (result.success) {
                    eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                        message: result.message,
                        type: 'info'
                    });
                }
            }

            // AI decides shoot action
            this.gameState.phase = GAME_CONSTANTS.PHASE_ACTION;
            eventBus.emit(GAME_CONSTANTS.EVENT_PHASE_CHANGE, { phase: this.gameState.phase });

            setTimeout(() => {
                const aiController2 = new AIController(this.gameState);
                const shootDecision = aiController2.decideShoot(player);

                let shootResult;
                if (shootDecision.target === 'self') {
                    shootResult = this.combatSystem.shootSelf();
                } else {
                    shootResult = this.combatSystem.shootOpponent(shootDecision.target);
                }

                // Handle combo if triggered
                if (shootResult.combo) {
                    setTimeout(() => {
                        const comboResult = this.combatSystem.executeComboShot();
                        this._endTurn(comboResult);
                    }, GAME_CONSTANTS.AI_THINK_DELAY);
                } else {
                    this._endTurn(shootResult);
                }
            }, GAME_CONSTANTS.AI_THINK_DELAY);
        }, GAME_CONSTANTS.AI_THINK_DELAY);
    }

    /**
     * End the current turn and process results
     * @param {object} shootResult
     */
    _endTurn(shootResult) {
        this.gameState.phase = GAME_CONSTANTS.PHASE_RESOLUTION;
        eventBus.emit(GAME_CONSTANTS.EVENT_PHASE_CHANGE, { phase: this.gameState.phase });

        // Check for cylinder reload
        this.combatSystem.reloadIfNeeded();

        // Check win condition
        const winner = this.gameState.checkWinCondition();
        if (winner) {
            this.gameState.winner = winner;
            this.gameState.phase = GAME_CONSTANTS.PHASE_GAME_OVER;
            eventBus.emit(GAME_CONSTANTS.EVENT_GAME_OVER, { winner });
            this.isProcessing = false;
            return;
        }

        // Advance to next turn
        this.gameState.nextTurn();
        this.isProcessing = false;

        // Start next turn
        this.startTurn();
    }

    /**
     * Handle human player's shoot action
     * @param {string} target - 'self' or player index
     */
    handleShoot(target) {
        if (this.isProcessing) return;
        if (this.gameState.getCurrentPlayer()?.isAI) return;

        this.isProcessing = true;
        this.gameState.phase = GAME_CONSTANTS.PHASE_ACTION;
        eventBus.emit(GAME_CONSTANTS.EVENT_PHASE_CHANGE, { phase: this.gameState.phase });

        let shootResult;
        if (target === 'self') {
            shootResult = this.combatSystem.shootSelf();
        } else {
            shootResult = this.combatSystem.shootOpponent(target);
        }

        // Handle combo if triggered
        if (shootResult.combo) {
            // Show combo notification, then auto-execute
            setTimeout(() => {
                const comboResult = this.combatSystem.executeComboShot();
                this._endTurn(comboResult);
            }, GAME_CONSTANTS.NOTIFICATION_DURATION);
        } else {
            this._endTurn(shootResult);
        }
    }

    /**
     * Handle human player's card play
     * @param {number} cardIndex
     * @param {number} targetIndex
     * @returns {object}
     */
    handlePlayCard(cardIndex, targetIndex) {
        if (this.isProcessing) return { success: false, message: 'Processing...' };
        if (this.gameState.getCurrentPlayer()?.isAI) {
            return { success: false, message: 'Not your turn' };
        }

        return this.cardSystem.playCard(cardIndex, targetIndex);
    }
}
