/* ============================================
   DIE TRYING - Game Manager (FSM)
   ============================================ */

class GameManager {
    constructor() {
        if (GameManager.instance) {
            return GameManager.instance;
        }
        GameManager.instance = this;

        this.gameState = null;
        this.cardSystem = null;
        this.combatSystem = null;
        this.turnManager = null;
        this.isRunning = false;
    }

    /**
     * Start a new game
     * @param {string} mode - Game mode
     * @param {string} aiDifficulty - AI difficulty
     */
    startGame(mode = GAME_CONSTANTS.MODE_FFA, aiDifficulty = GAME_CONSTANTS.AI_MEDIUM) {
        // Reset everything
        this.gameState = new GameState();
        this.gameState.init(mode, aiDifficulty);
        
        this.cardSystem = new CardSystem(this.gameState);
        this.combatSystem = new CombatSystem(this.gameState);
        this.turnManager = new TurnManager(this.gameState, this.combatSystem, this.cardSystem);

        this.isRunning = true;

        // Setup event listeners for UI updates
        this._setupEventListeners();

        // Start the first turn
        this.turnManager.startTurn();
    }

    /**
     * Setup event bus listeners for UI updates
     */
    _setupEventListeners() {
        // Clear previous listeners
        eventBus.clear();

        // Game state changes
        eventBus.on(GAME_CONSTANTS.EVENT_PHASE_CHANGE, (data) => {
            GameUI.updatePhase(data.phase);
        });

        eventBus.on(GAME_CONSTANTS.EVENT_TURN_START, (data) => {
            GameUI.updateActivePlayer(data.playerIndex);
            GameUI.updateAll();
        });

        eventBus.on(GAME_CONSTANTS.EVENT_LIFE_CHANGE, () => {
            GameUI.updateAll();
        });

        eventBus.on(GAME_CONSTANTS.EVENT_CARD_PLAYED, (data) => {
            GameUI.updateAll();
            if (data.result.message) {
                GameUI.showNotification(data.result.message, 'info');
            }
        });

        eventBus.on(GAME_CONSTANTS.EVENT_SHOOT, (data) => {
            // Gun animation would go here
        });

        eventBus.on(GAME_CONSTANTS.EVENT_LIVE_HIT, (data) => {
            GameUI.updateAll();
            GameUI.shakeScreen();
        });

        eventBus.on(GAME_CONSTANTS.EVENT_BLANK_HIT, () => {
            GameUI.updateAll();
        });

        eventBus.on(GAME_CONSTANTS.EVENT_COMBO_TRIGGER, (data) => {
            GameUI.showNotification('🎯 BLANK COMBO! Shoot yourself!', 'combo');
        });

        eventBus.on(GAME_CONSTANTS.EVENT_PLAYER_DEAD, (data) => {
            GameUI.updateAll();
            GameUI.markPlayerDead(data.playerIndex);
        });

        eventBus.on(GAME_CONSTANTS.EVENT_GAME_OVER, (data) => {
            this.isRunning = false;
            GameUI.showGameOver(data.winner);
        });

        eventBus.on(GAME_CONSTANTS.EVENT_CYLINDER_RESET, (data) => {
            GameUI.updateCylinderInfo(data);
        });

        eventBus.on(GAME_CONSTANTS.EVENT_NOTIFICATION, (data) => {
            GameUI.showNotification(data.message, data.type);
        });

        eventBus.on(GAME_CONSTANTS.EVENT_UI_UPDATE, () => {
            GameUI.updateAll();
        });
    }

    /**
     * Handle player shooting self
     */
    shootSelf() {
        if (!this.isRunning) return;
        const player = this.gameState?.getCurrentPlayer();
        if (!player || player.isAI) return;
        
        this.turnManager.handleShoot('self');
    }

    /**
     * Handle player shooting opponent
     * @param {number} targetIndex
     */
    shootOpponent(targetIndex) {
        if (!this.isRunning) return;
        const player = this.gameState?.getCurrentPlayer();
        if (!player || player.isAI) return;
        
        this.turnManager.handleShoot(targetIndex);
    }

    /**
     * Handle player playing a card
     * @param {number} cardIndex
     * @param {number} targetIndex
     * @returns {object}
     */
    playCard(cardIndex, targetIndex) {
        if (!this.isRunning) return { success: false, message: 'Game not running' };
        return this.turnManager.handlePlayCard(cardIndex, targetIndex);
    }

    /**
     * Get current game state for UI
     * @returns {object}
     */
    getStateForUI() {
        if (!this.gameState) return null;
        return this.gameState.toJSON();
    }

    /**
     * Reset game
     */
    reset() {
        this.gameState = null;
        this.cardSystem = null;
        this.combatSystem = null;
        this.turnManager = null;
        this.isRunning = false;
        eventBus.clear();
    }
}

// Global instance
const gameManager = new GameManager();
