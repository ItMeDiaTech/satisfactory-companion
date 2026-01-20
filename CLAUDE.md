# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev          # Start Electron app in development mode with hot reload

# Build
npm run build        # Build production-ready app (outputs to /out)
npm run preview      # Preview built app
npm run start        # Alias for preview

# Type checking
npm run typecheck              # Check both main and renderer
npm run typecheck:node         # Check main/preload (tsconfig.node.json)
npm run typecheck:renderer     # Check renderer (tsconfig.json)
```

## Architecture

This is an **Electron desktop application** for the game Satisfactory, built with electron-vite. It uses a three-process architecture:

### Process Structure

- **Main Process** (`src/main/`) - Electron main process, handles window management
- **Preload** (`src/preload/`) - Context bridge between main and renderer
- **Renderer** (`src/renderer/`) - React 19 + TailwindCSS 4 frontend

### Path Aliases

```typescript
@/*       → src/renderer/*
@shared/* → src/shared/*
```

### Key Directories

```
src/
├── main/           # Electron main process entry
├── preload/        # IPC context bridge
├── renderer/       # React frontend
│   ├── features/   # Feature modules (calculator, browser, power, layouts, reference)
│   ├── stores/     # Zustand state management
│   └── components/ # Shared UI components
└── shared/         # Types shared between processes
    └── types/game-data.ts  # Core game data types + constants

resources/data/     # Bundled JSON game data (items, recipes, buildings)
```

## Game Data Architecture

Game data flows through a Zustand store (`src/renderer/stores/game-data.ts`) that:
1. Loads bundled JSON from `resources/data/`
2. Converts arrays to Maps for O(1) lookups
3. Initializes Fuse.js for fuzzy search

### Core Types (src/shared/types/game-data.ts)

- `Item` - Game items with category, sink points, tier
- `Recipe` - Production recipes with ingredients, products, duration, building
- `Building` - Production buildings with power consumption, somersloop slots

### Critical Constants

```typescript
OVERCLOCK_EXPONENT = 1.321928  // Power scales as (clock/100)^1.321928
PURITY_MODIFIERS = { impure: 0.5, normal: 1.0, pure: 2.0 }
```

## Calculator Formulas

Power calculations in `src/renderer/features/calculator/utils/calculator-utils.ts`:

```typescript
// Production building power
Power = BasePower × (ClockSpeed/100)^1.321928 × (1 + SlotsUsed/MaxSlots)²

// Generator power (linear, not exponential)
Power = BasePower × (ClockSpeed/100)

// Miner output
Rate = BaseRate × PurityMod × (ClockSpeed/100)
```

## Styling

- TailwindCSS 4 with `@tailwindcss/postcss` plugin
- Dark theme using gray-800/900 backgrounds
- Orange accent color (orange-500/600) for interactive elements
- Import via `@import "tailwindcss";` in globals.css
