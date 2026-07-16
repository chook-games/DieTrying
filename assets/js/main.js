/* ============================================
   DIE TRYING - Main Entry Point
   ============================================ */

/**
 * Application initialization
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔫 Die Trying v0.1.0');
    console.log('💀 To win, you must lose it all.');
    
    // Preload Three.js (load in background)
    _preloadThree();
});

/**
 * Preload Three.js by creating a dummy scene
 */
function _preloadThree() {
    try {
        // Test if Three.js is loaded
        if (typeof THREE === 'undefined') {
            console.warn('Three.js not loaded yet, will initialize on game start');
        } else {
            console.log('✅ Three.js loaded');
        }
    } catch (e) {
        console.warn('Three.js preload check failed:', e);
    }
}

/**
 * Global error handler
 */
window.onerror = function(msg, url, line, col, error) {
    console.error('Game Error:', msg, error);
    GameUI.showNotification('⚠️ An error occurred. Check console.', 'info');
    return false;
};

/**
 * Prevent default touch behaviors on game elements
 */
document.addEventListener('touchstart', (e) => {
    if (e.target.closest('.game-card') || e.target.closest('.action-btn')) {
        e.preventDefault();
    }
}, { passive: false });
