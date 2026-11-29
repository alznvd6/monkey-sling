# AGENTS.md

## Project
Monkey Sling is a stylized 3D slingshot game for the browser.

## Technology
- TypeScript and ES Modules
- Three.js for rendering
- Rapier 3D for physics
- Vite for development and production builds

## Architecture rules
1. Keep rendering, physics, gameplay, world construction, camera control, and UI separate.
2. Inspect existing modules before creating new ones. Extend existing code where appropriate.
3. Keep modules focused; avoid monolithic files and unnecessary abstractions.
4. Rapier is the source of truth for dynamic rigid-body transforms. Sync Three.js visuals from physics.
5. Use a fixed timestep for physics simulation and an appropriate frame loop for rendering.
6. Camera changes must not modify physics or gameplay state.
7. Keep level layout data-driven rather than hardcoding every object in rendering code.
8. Clean up event listeners, animation frames, geometries, materials, and textures when disposing objects.
9. Avoid adding dependencies unless they solve a concrete project need.
10. Keep the production build passing after each task.

## Visual direction
- Bright, polished, stylized 3D cartoon look.
- Tropical island environment, soft lighting, colorful materials.
- Prefer reusable geometry/material helpers and optimized assets.
- Keep camera presets independent from gameplay logic.

## Gameplay direction
- Mouse-based slingshot interaction.
- Physics-driven projectile and destructible structures.
- Monkeys as targets.
- Multiple camera perspectives: side, isometric, and orbit/free camera.

## Asset rules
- Keep models in `public/assets/models/`, textures in `public/assets/textures/`, and audio in `public/assets/audio/`.
- Document the source and license of externally sourced assets in the README or an asset manifest.
- Do not assume a placeholder primitive is a finished character or production asset.

## Coding workflow
1. Read `README.md`, `docs/ARCHITECTURE.md`, and `docs/MILESTONES.md` before substantial changes.
2. Identify the smallest set of modules that need changes.
3. Implement the feature without breaking existing module boundaries.
4. Run `npm run build` and relevant tests.
5. Report what was implemented, what was tested, and any remaining limitations.
6. Never claim a feature works unless it has been tested.
