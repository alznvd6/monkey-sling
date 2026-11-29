# Architecture

## Runtime flow

`main.ts` creates `GameApp`. `GameApp` owns the application lifecycle and coordinates the renderer, world, physics, gameplay, camera, and UI modules.

## Module responsibilities

- `core/Renderer.ts`: create/configure the Three.js renderer and handle resizing.
- `core/GameLoop.ts`: run the frame loop and coordinate variable-rate rendering with fixed-step simulation. Frame deltas are clamped into a positive window so clock hiccups cannot stall the accumulator.
- `camera/CameraController.ts`: switch camera modes and handle orbit controls (orbit mode only).
- `camera/cameraPresets.ts`: store the side, isometric, orbit, and POV camera configurations.
- `physics/PhysicsWorld.ts`: initialize and own the Rapier world.
- `physics/PhysicsSync.ts`: synchronize Three.js objects with Rapier rigid bodies.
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
