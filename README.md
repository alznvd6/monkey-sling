# Monkey Sling

A stylized 3D browser slingshot game built with TypeScript, Three.js, Rapier 3D, and Vite.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Setup

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Project layout

- `src/app/`: application lifecycle and orchestration
- `src/core/`: renderer and game loop
- `src/camera/`: camera controller and presets
- `src/physics/`: Rapier world and visual/physics synchronization
- `src/world/`: environment and level construction
- `src/entities/`: game objects and characters
- `src/gameplay/`: slingshot, trajectory preview, and level state
- `src/ui/`: HUD and camera controls
- `public/assets/`: models, textures, and audio
- `docs/`: architecture and development milestones

See `AGENTS.md` for coding conventions and `docs/` for design notes.
