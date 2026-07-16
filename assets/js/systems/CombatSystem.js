/* ============================================
   DIE TRYING - Combat System
   ============================================ */

class CombatSystem {
    /**
     * @param {GameState} gameState
     */
    constructor(gameState) {
        this.gameState = gameState;
    }

    /**
     * Shoot self
     * @returns {object} Result of the shot
     */
    shootSelf() {
        const player = this.gameState.getCurrentPlayer();
        if (!player) {
            return { success: false, message: 'Not your turn' };
        }

        // Check if jammed
        if (player.statusEffects.jammed) {
            player.removeStatus(GAME_CONSTANTS.STATUS_JAMMED);
            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `${player.name}'s gun is jammed! No shot fired.`,
                type: 'info'
            });
            return { success: false, message: 'Gun is jammed!', jammed: true };
        }

        // Fire the cylinder
        const shotResult = this.gameState.cylinder.fire();
        player.stats.shotsFired++;

        eventBus.emit(GAME_CONSTANTS.EVENT_SHOOT, {
            shooter: player.id,
            target: player.id,
            isLive: shotResult.isLive
        });

        if (shotResult.isLive) {
            // LIVE - player loses a life
            const died = player.takeDamage();
            
            eventBus.emit(GAME_CONSTANTS.EVENT_LIVE_HIT, {
                target: player.id,
                died: died
            });

            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `💥 ${player.name} shot themselves! LIVE round!`,
                type: 'live'
            });

            if (died) {
                eventBus.emit(GAME_CONSTANTS.EVENT_PLAYER_DEAD, {
                    playerIndex: player.id
                });
            }

            return {
                success: true,
                isLive: true,
                target: player.id,
                died: died,
                shotResult: shotResult
            };
        } else {
            // BLANK - nothing happens
            eventBus.emit(GAME_CONSTANTS.EVENT_BLANK_HIT, {
                target: player.id
            });

            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `💨 ${player.name} shot themselves... BLANK.`,
                type: 'blank'
            });

            return {
                success: true,
                isLive: false,
                target: player.id,
                died: false,
                shotResult: shotResult
            };
        }
    }

    /**
     * Shoot an opponent
     * @param {number} targetIndex - Target player index
     * @returns {object} Result of the shot
     */
    shootOpponent(targetIndex) {
        const player = this.gameState.getCurrentPlayer();
        if (!player) {
            return { success: false, message: 'Not your turn' };
        }

        const target = this.gameState.players[targetIndex];
        if (!target || target.isDead) {
            return { success: false, message: 'Invalid target' };
        }

        // Check if jammed
        if (player.statusEffects.jammed) {
            player.removeStatus(GAME_CONSTANTS.STATUS_JAMMED);
            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `${player.name}'s gun is jammed! No shot fired.`,
                type: 'info'
            });
            return { success: false, message: 'Gun is jammed!', jammed: true };
        }

        // Fire the cylinder
        const shotResult = this.gameState.cylinder.fire();
        player.stats.shotsFired++;

        eventBus.emit(GAME_CONSTANTS.EVENT_SHOOT, {
            shooter: player.id,
            target: target.id,
            isLive: shotResult.isLive
        });

        if (shotResult.isLive) {
            // LIVE - opponent loses a life (BAD for shooter!)
            const died = target.takeDamage();
            
            eventBus.emit(GAME_CONSTANTS.EVENT_LIVE_HIT, {
                target: target.id,
                died: died
            });

            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `💥 ${player.name} shot ${target.name}! LIVE! (Oops, you helped them!)`,
                type: 'live'
            });

            if (died) {
                eventBus.emit(GAME_CONSTANTS.EVENT_PLAYER_DEAD, {
                    playerIndex: target.id
                });
            }

            return {
                success: true,
                isLive: true,
                target: target.id,
                died: died,
                shotResult: shotResult
            };
        } else {
            // BLANK - COMBO TRIGGERED! Must shoot self immediately
            eventBus.emit(GAME_CONSTANTS.EVENT_BLANK_HIT, {
                target: target.id
            });

            eventBus.emit(GAME_CONSTANTS.EVENT_COMBO_TRIGGER, {
                shooter: player.id,
                target: target.id
            });

            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: `🎯 ${player.name} guessed BLANK on ${target.name}! COMBO! Must shoot self!`,
                type: 'combo'
            });

            this.gameState.comboTriggered = true;

            return {
                success: true,
                isLive: false,
                target: target.id,
                died: false,
                combo: true,
                shotResult: shotResult
            };
        }
    }

    /**
     * Execute the forced combo self-shot
     * @returns {object} Result
     */
    executeComboShot() {
        if (!this.gameState.comboTriggered) {
            return { success: false, message: 'No combo to execute' };
        }

        const result = this.shootSelf();
        this.gameState.comboTriggered = false;
        return result;
    }

    /**
     * Check if cylinder needs reload
     * @returns {boolean}
     */
    needsReload() {
        return !this.gameState.cylinder.isLoaded;
    }

    /**
     * Reload cylinder if needed
     */
    reloadIfNeeded() {
        if (this.needsReload()) {
            this.gameState.cylinder.load();
            eventBus.emit(GAME_CONSTANTS.EVENT_NOTIFICATION, {
                message: '🔄 Cylinder reloaded with new chambers!',
                type: 'info'
            });
        }
    }
}
