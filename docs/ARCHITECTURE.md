# Architecture

## Runtime flow

`main.ts` creates `GameApp`. `GameApp` owns the application lifecycle and coordinates the renderer, world, physics, gameplay, camera, and UI modules.

## Module responsibilities

- `core/Renderer.ts`: create/configure the Three.js renderer and handle resizing.
- `core/GameLoop.ts`: run the frame loop and coordinate variable-rate rendering with fixed-step simulation. Frame deltas are clamped into a positive window so clock hiccups cannot stall the accumulator.
- `camera/CameraController.ts`: switch camera modes and handle orbit controls (orbit mode only).
- `camera/cameraPresets.ts`: store the side, isometric, orbit, and POV camera configurations.
- `physics/PhysicsWorld.ts`: initialize and own the Rapier world (one guarded instance per
  page), its event queue, and the fixed ground collider; dispatch collision events.
- `physics/PhysicsConfig.ts`: central gravity, timestep, solver, ground and material
  tuning (re-uses the game loop's timestep constants).
- `physics/CollisionGroups.ts`: packed Rapier interaction groups for ground, structure,
  projectile, and reserved environment/monkey layers.
- `physics/PhysicsSync.ts`: synchronize Three.js objects with Rapier rigid bodies.
- `physics/PhysicsDebug.ts`: dev-only T/R test launcher (not shipped).
- `world/createEnvironment.ts`: build reusable island/environment elements.
- `world/createLevel.ts`: construct a level from data.
- `entities/`: create reusable slingshot, projectile, block, and monkey entities.
- `gameplay/`: implement input-to-launch behavior, trajectory preview, and level state.
- `ui/`: implement HUD and camera selection controls.

## Important design constraints

- Physics owns dynamic object transforms; rendering mirrors them.
- Camera controls are presentation-only and must not change the simulation.
- Level content should be data-driven.
- Use a fixed physics timestep and clean up all allocated resources.

## Physics simulation (M2)

- Each fixed update runs, in order: `physics.step()` → `PhysicsSync.sync()` → presentation
  (environment animation, camera). Rendering happens at variable rate; nothing else steps
  the world, so there is exactly one physics clock.
- Rapier `0.21.0`, gravity `(0, -9.81, 0)`, `dt = 1/60 s`, solver iterations `8`, up to 8
  substeps per frame with a clamped `0.1 s` frame delta.
- The ground is a single fixed cuboid whose top face sits on `GROUND_Y`; the ocean is not a
  collider. Decorative scenery has no collider.
- Dynamic rigid bodies are synced by detaching their visual from the authored parent and
  attaching it under an identity `physics-root`, so Rapier's world-space pose maps directly
  to the visual's local pose and the target group's `-90°` yaw is never applied twice.
- Collision events are drained in `PhysicsWorld.step()` and dispatched to listeners; they
  are kept separate from scoring/progression.
- `window.__debug` and the T/R test launcher exist only in dev builds.

## World coordinates

- X is the horizontal gameplay direction; the projectile travels toward positive X.
- Y is up. The grassy island plateau is `GROUND_Y = 1.4`; level pieces store their Y
  relative to that plane. The sea surface is below 0.
- Z is depth; the play lane is `z = 0`.
- Slingshot at `x = -13`, target fort centred on `x = 11`, level XZ origin roughly `(0, 0)`.

## Camera presentation

One `PerspectiveCamera` serves all four modes. `CameraController` interpolates position,
look-at target, and FOV over 0.9 s with cubic easing, and only enables `OrbitControls`
while orbit is active. Fixed compositions use `adaptive` FOV: below 16:9 the vertical
FOV widens (capped at 74 degrees) so the slingshot and fort keep their horizontal framing
in narrow windows.

| Mode | Composition |
|---|---|
| Side | Perpendicular to the lane, both gameplay objects fully framed |
| Isometric | ~48 degrees azimuth, ~33 degrees elevation, whole level visible |
| Orbit | User-controlled rotation and zoom with clamped distance and polar angle, no pan |
| POV | Eye 5.6 units behind the slingshot looking down the lane at the fort; fork in the foreground, target unobstructed |
