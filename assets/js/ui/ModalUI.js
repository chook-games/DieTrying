/* ============================================
   DIE TRYING - Modal UI Controller
   ============================================ */

/**
 * Start the game from the main menu
 */
function startGame() {
    const difficulty = document.getElementById('ai-difficulty')?.value || GAME_CONSTANTS.AI_MEDIUM;
    
    // Hide menu, show game
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    // Initialize 3D scene
    gameScene.init();
    
    // Start the game
    gameManager.startGame(GAME_CONSTANTS.MODE_FFA, difficulty);
}

/**
 * Show settings modal
 */
function showSettings() {
    document.getElementById('settings-modal').classList.remove('hidden');
}

/**
 * Close settings modal
 */
function closeSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
}

/**
 * Show how to play modal
 */
function showHowToPlay() {
    document.getElementById('howtoplay-modal').classList.remove('hidden');
}

/**
 * Close how to play modal
 */
function closeHowToPlay() {
    document.getElementById('howtoplay-modal').classList.add('hidden');
}

/**
 * Show opponent selection for shooting
 */
function showOpponentSelect() {
    const state = gameManager.getStateForUI();
    if (!state) return;

    const select = document.getElementById('opponent-select');
    const buttons = select.querySelectorAll('.target-btn:not(.cancel)');
    
    // Update opponent names and visibility
    const aliveOpponents = state.players
        .map((p, i) => ({ p, i }))
        .filter(({ p, i }) => !p.isDead && i !== 0);

    buttons.forEach((btn, idx) => {
        if (idx < aliveOpponents.length) {
            const opponent = aliveOpponents[idx];
            btn.textContent = `${opponent.p.name} (${'❤️'.repeat(opponent.p.lives)})`;
            btn.style.display = 'block';
            btn.onclick = () => {
                gameManager.shootOpponent(opponent.i);
                select.classList.add('hidden');
            };
        } else {
            btn.style.display = 'none';
        }
    });

    select.classList.remove('hidden');
}

/**
 * Cancel opponent selection
 */
function cancelOpponentSelect() {
    document.getElementById('opponent-select').classList.add('hidden');
}

/**
 * Cancel card target selection
 */
function cancelCardTarget() {
    document.getElementById('card-target-select').classList.add('hidden');
}

/**
 * Go back to main menu
 */
function backToMenu() {
    // Reset game
    gameManager.reset();
    gameScene.destroy();
    
    // Hide game, show menu
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('gameover-modal').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
}
