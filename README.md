# 🔫 Die Trying

> **To win, you must lose it all.**

A dark, tactical, turn-based multiplayer card & roulette game that flips survival mechanics on their head. Instead of trying to stay alive, you must be the **first player to lose all your lives**.

## 🎮 How to Play

### The Reverse Hook
- You have **3 lives**. The first player to reach **0 lives WINS**.
- Healing is an act of war. Sabotage is mercy.

### Your Turn
1. **Draw** a card from the deck
2. **Play** 0-1 cards (optional)
3. **Shoot** yourself or an opponent

### Shooting
- **Shoot SELF**: Live round = lose 1 life (good!). Blank = nothing.
- **Shoot OPPONENT**: Live = they lose life (bad!). Blank = COMBO! Must shoot self immediately.

### The Cylinder
- **8 chambers**, loaded with **1-4 live bullets** (random)
- Cylinder **does NOT reset** after a live shot
- Resets only when **all live bullets are exhausted**
- Track remaining chambers and live bullets to calculate odds!

## 🃏 Cards (8 Types)

| Card | Effect |
|------|--------|
| 💉 Transfusion | Give 1 life to opponent |
| 🏥 Forced Therapy | Force-heal opponent +1 |
| 🛡️ Kevlar Vest | Give shield to opponent |
| 🔧 Barrel Jam | Jam opponent's gun |
| ⏭️ Forced Skip | Skip opponent's turn |
| 👁️ X-Ray Vision | Reveal current chamber |
| 🔄 Cylinder Spin | Re-randomize cylinder |
| 🔀 Fate Swap | Swap hands with opponent |

## 🎯 Game Modes

- **Free For All** (v0.1) - 4 players, first to die wins
- **Sudden Death Co-op** (Coming Soon) - 2v2, first team death wins
- **Graveyard Pact** (Coming Soon) - 2v2, both must die to win

## 🛠️ Tech Stack

- **HTML5 / CSS3** - UI layout & styling
- **JavaScript (ES6+)** - Game engine & logic
- **Three.js** - 3D gun model & animations
- **Capacitor** - Mobile APK build (future)

## 📁 Project Structure

```
DieTrying/
├── index.html              # Entry point
├── assets/
│   ├── css/                # Styles
│   ├── js/
│   │   ├── core/           # Constants, EventBus, GameManager
│   │   ├── models/         # Player, Card, GunCylinder, GameState
│   │   ├── systems/        # CardSystem, CombatSystem, TurnManager, WinCondition
│   │   ├── ai/             # AIController (3 tiers)
│   │   ├── three/          # Three.js scene & gun model
│   │   └── ui/             # GameUI, CardHandUI, ModalUI
│   └── textures/           # (future)
├── lib/                    # Three.js library
├── capacitor.config.json   # Mobile build config
└── README.md
```

## 🚀 Development

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari)
- For mobile: Capacitor CLI (`npm install -g @capacitor/cli`)

### Running Locally
```bash
# Using any static file server
npx serve .
# Or open index.html directly in browser
```

### Building for Android (Future)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap copy
npx cap open android
```

## 📝 License

MIT
