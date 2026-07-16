/* ============================================
   DIE TRYING - Gun Cylinder Model
   ============================================ */

class GunCylinder {
    constructor() {
        this.chambers = [];
        this.currentIndex = 0;
        this.totalChambers = GAME_CONSTANTS.CYLINDER_SIZE;
        this.remainingLives = 0;
        this.totalShotsFired = 0;
        this.isLoaded = false;
    }

    /**
     * Load the cylinder with random live/blank configuration
     */
    load() {
        this.chambers = [];
        this.currentIndex = 0;
        this.totalShotsFired = 0;

        // Random number of live bullets (1-4)
        const liveCount = Math.floor(Math.random() * 
            (GAME_CONSTANTS.MAX_LIVE_BULLETS - GAME_CONSTANTS.MIN_LIVE_BULLETS + 1)) + 
            GAME_CONSTANTS.MIN_LIVE_BULLETS;

        this.remainingLives = liveCount;

        // Create chamber array
        for (let i = 0; i < this.totalChambers; i++) {
            this.chambers.push({
                index: i,
                type: i < liveCount ? 'live' : 'blank',
                revealed: false,
                fired: false
            });
        }

        // Shuffle chambers
        this._shuffleChambers();
        this.isLoaded = true;

        eventBus.emit(GAME_CONSTANTS.EVENT_CYLINDER_RESET, {
            totalChambers: this.totalChambers,
            remainingLives: this.remainingLives
        });
    }

    /**
     * Shuffle the chamber array (Fisher-Yates)
     */
    _shuffleChambers() {
        for (let i = this.chambers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.chambers[i], this.chambers[j]] = [this.chambers[j], this.chambers[i]];
        }
        // Re-index after shuffle
        this.chambers.forEach((ch, idx) => ch.index = idx);
    }

    /**
     * Get the current chamber to be fired
     * @returns {object|null} Chamber object or null if empty
     */
    getCurrentChamber() {
        if (this.currentIndex >= this.totalChambers) return null;
        return this.chambers[this.currentIndex];
    }

    /**
     * Fire the current chamber
     * @returns {object} Result of the shot
     */
    fire() {
        const chamber = this.getCurrentChamber();
        if (!chamber) {
            // Cylinder is empty, reload
            this.load();
            return this.fire();
        }

        chamber.fired = true;
        chamber.revealed = true;
        this.currentIndex++;
        this.totalShotsFired++;

        const isLive = chamber.type === 'live';
        if (isLive) {
            this.remainingLives--;
        }

        // Check if all live bullets have been fired
        if (this.remainingLives <= 0) {
            // Will reload on next fire
            this.isLoaded = false;
        }

        return {
            isLive: isLive,
            chamber: chamber,
            chambersRemaining: this.totalChambers - this.currentIndex,
            livesRemaining: this.remainingLives,
            needsReload: this.remainingLives <= 0 && this.currentIndex < this.totalChambers
        };
    }

    /**
     * Spin the cylinder (re-randomize remaining chambers)
     */
    spin() {
        const remaining = this.chambers.slice(this.currentIndex);
        const fired = this.chambers.slice(0, this.currentIndex);

        // Shuffle remaining chambers
        for (let i = remaining.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
        }

        // Reconstruct full chamber array
        this.chambers = [...fired, ...remaining];
        this.chambers.forEach((ch, idx) => ch.index = idx);
        this.currentIndex = fired.length;

        eventBus.emit(GAME_CONSTANTS.EVENT_CYLINDER_RESET, {
            totalChambers: this.totalChambers - this.currentIndex,
            remainingLives: this.remainingLives
        });
    }

    /**
     * Get cylinder state info for UI
     * @returns {object}
     */
    getInfo() {
        return {
            chambersRemaining: this.totalChambers - this.currentIndex,
            totalChambers: this.totalChambers,
            livesRemaining: this.remainingLives,
            currentIndex: this.currentIndex,
            isLoaded: this.isLoaded
        };
    }

    /**
     * Reset cylinder
     */
    reset() {
        this.chambers = [];
        this.currentIndex = 0;
        this.totalChambers = GAME_CONSTANTS.CYLINDER_SIZE;
        this.remainingLives = 0;
        this.totalShotsFired = 0;
        this.isLoaded = false;
    }
}
