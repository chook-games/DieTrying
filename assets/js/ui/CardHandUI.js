/* ============================================
   DIE TRYING - Card Hand UI Renderer
   ============================================ */

class CardHandUI {
    /**
     * Render the player's card hand
     */
    static render() {
        const container = document.getElementById('card-hand');
        if (!container) return;

        const state = gameManager.getStateForUI();
        if (!state) return;

        const player = state.players[0]; // P1 is always the human player
        if (!player) return;

        // Clear container
        container.innerHTML = '';

        // Get actual card objects from game state
        const gameState = gameManager.gameState;
        if (!gameState) return;

        const humanPlayer = gameState.players[0];
        if (!humanPlayer) return;

        // Render each card
        humanPlayer.hand.forEach((card, index) => {
            const cardEl = document.createElement('div');
            cardEl.className = `game-card type-${card.type}`;
            cardEl.dataset.index = index;

            // Card content
            cardEl.innerHTML = `
                <div class="card-emoji">${card.emoji}</div>
                <div class="card-name">${card.name}</div>
                <div class="card-desc">${card.description}</div>
            `;

            // Disable if not player's turn or already played a card
            const isPlayerTurn = state.currentPlayerIndex === 0 && 
                                (state.phase === 'card' || state.phase === 'action');
            const canPlay = isPlayerTurn && !gameState.cardPlayedThisTurn;

            if (!canPlay) {
                cardEl.classList.add('disabled');
            } else {
                cardEl.onclick = () => CardHandUI._onCardClick(index, card);
            }

            container.appendChild(cardEl);
        });
    }

    /**
     * Handle card click
     * @param {number} index - Card index in hand
     * @param {Card} card - Card object
     */
    static _onCardClick(index, card) {
        const state = gameManager.getStateForUI();
        if (!state) return;

        // Check if it's the human player's turn
        if (state.currentPlayerIndex !== 0) return;

        // Check if card already played this turn
        if (gameManager.gameState.cardPlayedThisTurn) return;

        // If card requires a target, show target selection
        if (card.requiresTarget()) {
            GameUI.showCardTargetSelect(index, card);
        } else {
            // Self-target card (X-Ray, Cylinder Spin)
            const result = gameManager.playCard(index, 0);
            if (result.success) {
                GameUI.updateAll();
                if (result.message) {
                    GameUI.showNotification(result.message, 'info');
                }
            } else {
                GameUI.showNotification(result.message || 'Cannot play that card!', 'info');
            }
        }
    }
}
