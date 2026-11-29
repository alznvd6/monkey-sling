# Development Milestones

## M1 - 3D foundation (complete)
- [x] Three.js scene, renderer, resize handling, and lighting
- [x] Stylized tropical test environment
- [x] Side, isometric, and orbit camera modes
- [x] First-person POV camera mode

**Implemented**
- `core/Renderer.ts` configures antialiasing, color management, ACES tone mapping, pixel-ratio clamping, PCF shadows, and `ResizeObserver`-driven resizing.
- `core/GameLoop.ts` runs a fixed 1/60 s update with variable-rate rendering, clamps long frames, and guarantees a single animation loop. Frame deltas are clamped to a positive window so a backwards or stalled `requestAnimationFrame` timestamp cannot drain the accumulator and silently stop the fixed-step update.
- `camera/CameraController.ts` owns preset switching, smooth 0.9 s transitions, and damped `OrbitControls` for orbit mode only. Camera state never feeds back into world state.
- `camera/cameraPresets.ts` defines the four presets: side, isometric, orbit, and a POV eye behind the slingshot aimed down the play lane at the target fort.
- `world/createEnvironment.ts` builds the procedural island, gradient sky dome, animated ocean, palms, rocks, bushes, grass, flowers, clouds, distant islands, and lighting.
- `world/createLevel.ts` builds the slingshot, coconut projectile, stone-and-wood fort, crates, banner, and clearings from the data-driven `LEVEL_1_1` config.
- `ui/HUD.ts` and `ui/CameraSelector.ts` overlay the canvas with the title, level, shots, score, and active camera state.
- Static shadows are rendered once and reused; M2 should refresh them when dynamic bodies move.

**POV notes**
- The POV eye sits 5.6 units behind and slightly to the right of the slingshot
  (`-18.6, 5, 2` looking at `11, 3.9, 0`), so the fork, stretched band, and loaded
  coconut hold the left foreground while the fort stays centred. A raycast sweep over
  the fort's camera-facing face found no slingshot occlusion. Orbit is never enabled in
  POV, so the framing is stable.
- Procedural forearms and hands were prototyped and removed: at the depth needed to keep the fort visible the grips sit behind the coconut or the fork base, and in the air they read as floating props. The milestone only asked for them where practical.

**Verification**
- `npm run build` passes (TypeScript + Vite; one chunk-size advisory for the Three.js/Rapier bundle).
- Headless Chrome (CDP) run at 1920x1080, 1600x900, 1366x768, 1280x720, and 820x1000:
  every mode activates exactly one button and settles on its preset, the slingshot and
  fort stay inside the frame at desktop sizes, and there are no page exceptions or
  console errors.
- All 12 camera transitions settle exactly on the target preset without changing the
  canvas, scene graph, or level entities; OrbitControls is enabled only in orbit mode.
- Orbit drag and wheel zoom were exercised with real input events; resize while POV is
  active re-applies adaptive framing.
- `game.stop()` removes all canvas/UI nodes and stops the loop; reload starts cleanly.
- Isometric elevation is 32.9 degrees; side, isometric, and orbit are perspective
  cameras (orthographic side view was preferred but not required for M1).
- Reference screenshots: `docs/screenshots/m1/`.
- M1 uses procedural primitives only. No physics is simulated yet.

## M2 - Physics foundation
- [ ] Initialize Rapier 3D
- [ ] Add ground, projectile, and test rigid bodies
- [ ] Synchronize physics transforms to Three.js

## M3 - Slingshot mechanics
- [ ] Pointer drag input
- [ ] Launch force and release behavior
- [ ] Trajectory preview

## M4 - Gameplay
- [ ] Destructible wooden and stone blocks
- [ ] Monkey targets
- [ ] Shots, scoring, win/loss, and restart flow

## M5 - Polish
- [ ] Final stylized models and materials
- [ ] Effects, audio, animations, and HUD polish
- [ ] Performance and production-build checks
