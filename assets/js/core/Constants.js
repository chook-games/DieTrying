/* ============================================
   DIE TRYING - Game Constants
   ============================================ */

const GAME_CONSTANTS = {
    // Player
    MAX_PLAYERS: 4,
    STARTING_LIVES: 3,
    MAX_LIVES: 3,
    STARTING_HAND_SIZE: 2,
    MAX_HAND_SIZE: 5,
    CARDS_PER_TURN: 1, // max cards playable per turn

    // Cylinder
    CYLINDER_SIZE: 8,
    MIN_LIVE_BULLETS: 1,
    MAX_LIVE_BULLETS: 4,

    // Deck
    DECK_SIZE: 40,
    CARDS_PER_TYPE: 5, // 5 copies of each card type

    // Turn
    AI_THINK_DELAY: 1000, // ms delay for AI "thinking"
    NOTIFICATION_DURATION: 2000, // ms

    // Game modes
    MODE_FFA: 'ffa',
    MODE_SUDDEN_DEATH: 'sudden_death',
    MODE_GRAVEYARD_PACT: 'graveyard_pact',

    // Phases
    PHASE_DRAW: 'draw',
    PHASE_CARD: 'card',
    PHASE_ACTION: 'action',
    PHASE_RESOLUTION: 'resolution',
    PHASE_GAME_OVER: 'game_over',

    // Card types
    CARD_TRANSFUSION: 'transfusion',
    CARD_FORCED_THERAPY: 'forced_therapy',
    CARD_KEVLAR_VEST: 'kevlar_vest',
    CARD_BARREL_JAM: 'barrel_jam',
    CARD_FORCED_SKIP: 'forced_skip',
    CARD_XRAY_VISION: 'xray_vision',
    CARD_CYLINDER_SPIN: 'cylinder_spin',
    CARD_FATE_SWAP: 'fate_swap',

    // Status effects
    STATUS_SHIELD: 'shield',
    STATUS_JAMMED: 'jammed',
    STATUS_SKIPPED: 'skipped',

    // AI difficulty
    AI_EASY: 'easy',
    AI_MEDIUM: 'medium',
    AI_HARD: 'hard',

    // Events
    EVENT_GAME_START: 'game:start',
    EVENT_TURN_START: 'turn:start',
    EVENT_PHASE_CHANGE: 'phase:change',
    EVENT_CARD_PLAYED: 'card:played',
    EVENT_SHOOT: 'shoot',
    EVENT_LIVE_HIT: 'live:hit',
    EVENT_BLANK_HIT: 'blank:hit',
    EVENT_COMBO_TRIGGER: 'combo:trigger',
    EVENT_LIFE_CHANGE: 'life:change',
    EVENT_PLAYER_DEAD: 'player:dead',
    EVENT_GAME_OVER: 'game:over',
    EVENT_CYLINDER_RESET: 'cylinder:reset',
    EVENT_NOTIFICATION: 'notification',
    EVENT_UI_UPDATE: 'ui:update'
};
