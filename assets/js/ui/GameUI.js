/* ============================================
   DIE TRYING - Game UI Controller
   ============================================ */

class GameUI {
    /**
     * Update all UI elements
     */
    static updateAll() {
        const state = gameManager.getStateForUI();
        if (!state) return;

        state.players.forEach((player, index) => {
            GameUI.updatePlayerPanel(index, player);
        });

        GameUI.updateCylinderInfo();
        GameUI.updateTurnInfo();
        CardHandUI.render();
    }

    /**
     * Update a single player panel
     * @param {number} index - Player index
     * @param {object} playerData - Player data from toJSON()
     */
    static updatePlayerPanel(index, playerData) {
        const panel = document.getElementById(`player-p${index + 1}`);
        const livesEl = document.getElementById(`lives-p${index + 1}`);
        const cardsEl = document.getElementById(`cards-p${index + 1}`);
        const statusEl = document.getElementById(`status-p${index + 1}`);

        if (!panel || !livesEl) return;

        // Update lives
        const hearts = '❤️'.repeat(playerData.lives) + '🖤'.repeat(3 - playerData.lives);
        livesEl.textContent = hearts || '💀';

        // Update card count
        cardsEl.textContent = `🃏 ${playerData.handCount}`;

        // Update status effects
        const effects = [];
        if (playerData.statusEffects.shield) effects.push('🛡️');
        if (playerData.statusEffects.jammed) effects.push('🔧');
        if (playerData.statusEffects.skipped) effects.push('⏭️');
        statusEl.textContent = effects.join(' ');

        // Update dead state
        if (playerData.isDead) {
            panel.classList.add('dead');
        } else {
            panel.classList.remove('dead');
        }
    }

    /**
     * Update active player highlight
     * @param {number} playerIndex
     */
    static updateActivePlayer(playerIndex) {
        // Remove all highlights
        for (let i = 1; i <= 4; i++) {
            const highlight = document.getElementById(`highlight-p${i}`);
            if (highlight) {
                highlight.classList.remove('active');
            }
        }

        // Add highlight to current player
        const highlight = document.getElementById(`highlight-p${playerIndex + 1}`);
        if (highlight) {
            highlight.classList.add('active');
        }
    }

    /**
     * Update cylinder info display
     * @param {object} data - Optional cylinder data
     */
    static updateCylinderInfo(data) {
        const state = gameManager.getStateForUI();
        if (!state && !data) return;

        const chamberDisplay = document.getElementById('chamber-display');
        const livesDisplay = document.getElementById('lives-display');

        if (data) {
            chamberDisplay.textContent = `${data.totalChambers}/${data.totalChambers}`;
            livesDisplay.textContent = `⚡ ${data.remainingLives}`;
        } else if (state) {
            chamberDisplay.textContent = `${state.cylinder.chambersRemaining}/${state.cylinder.totalChambers}`;
            livesDisplay.textContent = `⚡ ${state.cylinder.livesRemaining}`;
        }
    }

    /**
     * Update turn info display
     */
    static updateTurnInfo() {
        const turnPhase = document.getElementById('turn-phase');
        const state = gameManager.getStateForUI();
        if (!state) return;

        const currentPlayer = state.players[state.currentPlayerIndex];
        if (!currentPlayer) return;

        const phaseNames = {
            'draw': 'Drawing card...',
            'card': `${currentPlayer.name}'s turn - Play a card or shoot`,
            'action': `${currentPlayer.name} is aiming...`,
            'resolution': 'Resolving...',
            'game_over': 'Game Over!'
        };

        turnPhase.textContent = phaseNames[state.phase] || 'Waiting...';

        // Show/hide action buttons for human player
        const actionButtons = document.getElementById('action-buttons');
        const opponentSelect = document.getElementById('opponent-select');
        
        if (state.phase === 'card' || state.phase === 'action') {
            if (currentPlayer.isAI) {
                actionButtons.classList.add('hidden');
                opponentSelect.classList.add('hidden');
            } else {
                if (state.phase === 'action') {
                    actionButtons.classList.remove('hidden');
                } else {
                    actionButtons.classList.add('hidden');
                }
            }
        } else {
            actionButtons.classList.add('hidden');
            opponentSelect.classList.add('hidden');
        }
    }

    /**
     * Update phase display
     * @param {string} phase
     */
    static updatePhase(phase) {
        // Phase changes are handled in updateTurnInfo
    }

    /**
     * Show a notification toast
     * @param {string} message
     * @param {string} type - 'live' | 'blank' | 'combo' | 'info'
     */
    static showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;

        notification.textContent = message;
        notification.className = type;
        notification.classList.remove('hidden');

        setTimeout(() => {
            notification.classList.add('hidden');
        }, GAME_CONSTANTS.NOTIFICATION_DURATION);
    }

    /**
     * Screen shake effect
     */
    static shakeScreen() {
        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen) return;

        gameScreen.style.animation = 'none';
        // Force reflow
        void gameScreen.offsetHeight;
        gameScreen.style.animation = 'screen-shake 0.3s ease';
        
        setTimeout(() => {
            gameScreen.style.animation = '';
        }, 300);
    }

    /**
     * Mark a player as dead
     * @param {number} playerIndex
     */
    static markPlayerDead(playerIndex) {
        const panel = document.getElementById(`player-p${playerIndex + 1}`);
        if (panel) {
            panel.classList.add('dead');
        }
    }

    /**
     * Show game over screen
     * @param {object} winner
     */
    static showGameOver(winner) {
        const modal = document.getElementById('gameover-modal');
        const title = document.getElementById('gameover-title');
        const message = document.getElementById('gameover-message');

        if (!modal || !title || !message) return;

        title.textContent = '💀 GAME OVER 💀';
        message.textContent = winner.message || `${winner.winner.name} wins!`;
        
        modal.classList.remove('hidden');
    }

    /**
     * Show card target selection modal
     * @param {number} cardIndex
     * @param {Card} card
     */
    static showCardTargetSelect(cardIndex, card) {
        const modal = document.getElementById('card-target-select');
        const nameSpan = document.getElementById('card-target-name');
        const options = document.getElementById('card-target-options');

        if (!modal || !nameSpan || !options) return;

        nameSpan.textContent = card.name;
        options.innerHTML = '';

        const state = gameManager.getStateForUI();
        if (!state) return;

        const validTargets = card.getValidTargets(
            gameManager.gameState,
            state.currentPlayerIndex
        );

        validTargets.forEach(targetIndex => {
            const player = state.players[targetIndex];
            const btn = document.createElement('button');
            btn.className = 'target-btn';
            btn.textContent = `${player.name} (${'❤️'.repeat(player.lives)})`;
            btn.onclick = () => {
                const result = gameManager.playCard(cardIndex, targetIndex);
                if (result.success) {
                    modal.classList.add('hidden');
                    GameUI.updateAll();
                } else {
                    GameUI.showNotification(result.message || 'Cannot play that card!', 'info');
                }
            };
            options.appendChild(btn);
        });

        modal.classList.remove('hidden');
    }
}

// ============================================
// CSS for screen shake
// ============================================

const style = document.createElement('style');
style.textContent = `
@keyframes screen-shake {
    0%, 100% { transform: translate(0, 0); }
    10% { transform: translate(-5px, 3px); }
    20% { transform: translate(5px, -3px); }
    30% { transform: translate(-3px, 5px); }
    40% { transform: translate(3px, -5px); }
    50% { transform: translate(-5px, -3px); }
    60% { transform: translate(5px, 3px); }
    70% { transform: translate(-3px, -5px); }
    80% { transform: translate(3px, 5px); }
    90% { transform: translate(-5px, 3px); }
}
`;
document.head.appendChild(style);
