# M2 Resume Report — Physics Engine, Rigid Bodies, Collision & Destruction

> Recovery and completion report for **M2 — Rapier physics integration**.
> Updated 2026-11-30 after recovering the interrupted previous session, repairing the
> development impact test, and re-verifying the whole milestone against the live app.

## 1. Handoff state (what this session found)

**Project root:** `D:\Projects\monkey-sling`
**Branch:** `physics-engine-rigid-body` (tracks `origin/physics-engine-rigid-body`)
**Last commit:** `0bb8f63 Merge pull request #2 from alznvd6/correct-object-positions`

When this session started, the working tree contained the previous agent's **uncommitted
M2 implementation**:

| Item | State |
|---|---|
| Modified (unstaged) | `src/app/GameApp.ts`, `src/core/GameLoop.ts`, `src/entities/DestructibleBlock.ts`, `src/entities/Projectile.ts`, `src/main.ts`, `src/physics/PhysicsSync.ts`, `src/physics/PhysicsWorld.ts`, `src/world/createEnvironment.ts`, `src/world/createLevel.ts` |
| Untracked | `src/physics/CollisionGroups.ts`, `src/physics/PhysicsConfig.ts`, `src/physics/PhysicsDebug.ts`, `vite.config.ts`, `docs/screenshots/m2/` |
| Staged | none |
| Build | Passing (`tsc && vite build`) |
| Dev server | Running on `http://localhost:5173/`; headless Chrome CDP on `9222` |
| Tests | None (no test script; validation is scripted CDP under `tmp/`, git-ignored) |

### Previous agent's likely stopping point

The previous agent had already written nearly all of M2 (world, sync, bodies, colliders,
collision events, fixed-step integration, a dev test launcher) and had run a scripted
verification that captured screenshots. It stopped while **tuning the development impact
test**: its `testLauncher` arc `(28, 5.6)` only grazed the underside front corner of the
crossbeam, so the fort did **not** visibly collapse in the captured screenshots
(`E.impact` reported `movedCount: 1`, i.e. only the projectile moved). The M2 resume
report, `MILESTONES.md`, and `ARCHITECTURE.md` had not been updated, and the work was
not committed.

## 2. Feature status

Status key: **COMPLETE** = implemented and verified, **PARTIAL** = implemented but
incomplete, **MISSING** = not implemented, **BROKEN** = incorrect, **UNVERIFIED** = not
yet exercised.

| Area | Status | Evidence |
|---|---|---|
| Rapier initialization (single WASM load, one world) | COMPLETE | Dynamic import cached in `loadRapier()`; duplicate `PhysicsWorld.create()` throws. `A.init` / `A.duplicateCreate`. |
| Gravity + fixed timestep + solver iterations | COMPLETE | `-9.81` Y, `dt = 1/60`, `numSolverIterations = 8`. `A.init`. |
| Fixed-step loop integration (accumulator, bounded substeps, max delta) | COMPLETE | `GameLoop` runs a single rAF loop; physics steps inside the fixed update, render at variable rate. |
| Ground body/collider (fixed cuboid, top at `GROUND_Y`) | COMPLETE | Sits at plateau height; fall test stops and sleeps. `B.fallingBlock`. |
| Per-piece rigid bodies & colliders (cuboids sized to meshes) | COMPLETE | 21 level pieces + ground = 22 bodies / 22 colliders. `A.init`. |
| Dynamic vs fixed pieces | COMPLETE | Foundation + front step fixed; 19 pieces dynamic. `A.init.dynamicEntities = 19`. |
| Projectile (dynamic ball, CCD, gravity, velocity, spin) | COMPLETE | `D.projectile`: mass 139.65 kg, r 0.42, CCD on, `linvel (40,7,0)`; impacts register at 40 m/s. |
| Destructible wood/stone/crate materials | COMPLETE | Density/friction/restitution presets in `PhysicsConfig`. |
| Structure initial stability (≥10 s) | COMPLETE | `C.stability`: max displacement 0 over 601 steps, 19/19 asleep, none below ground. |
| Impact destruction | COMPLETE (after repair) | With the repaired arc, top crate is flung ~8 m off the fort, front plank drops, two planks jostle. `E.impact` `movedCount: 5`. |
| Collision events | COMPLETE | Projectile↔wood/crate/ground events fire; logged via `onCollision`. `E.impact.projectileContacts`. |
| Rapier → Three.js synchronization | COMPLETE | Zero drift, all dynamic visuals parented under `physics-root`. `F.sync`. |
| Camera modes after physics | COMPLETE | Side/isometric/orbit/POV all settle exactly on presets; one active button. `G.cameras`. |
| Reset & cleanup (no leaked bodies, clean stop/reload) | COMPLETE | `H.keys`, `H.cycles`, `H.stop`, `H.reload`. |
| Dev test launcher (T fire / R reset, dev-only) | COMPLETE | `PhysicsDebug.ts`, `import.meta.env.DEV` gated. |
| Monkey targets | MISSING (out of scope) | `entities/Monkey.ts` is a placeholder; no monkey exists in `LEVEL_1_1`. Planned for M4. |
| Loaded (unfired) projectile body | VISUAL ONLY (by design) | The pouch coconut is a static visual; slingshot launch input is M3. |

## 3. Exact physics configuration

From `src/physics/PhysicsConfig.ts`:

| Parameter | Value |
|---|---|
| Gravity | `{ x: 0, y: -9.81, z: 0 }` (Y up) |
| Fixed timestep | `1/60` s (shared with `GameLoop.FIXED_TIMESTEP`) |
| Max substeps / frame | 8 (`MAX_STEPS_PER_FRAME`) |
| Max frame delta | 0.1 s |
| Solver iterations | 8 |
| Ground collider | Fixed cuboid, half-extents `32 × 0.75 × 24`, top face at `GROUND_Y = 1.4` |
| Projectile | Ball radius 0.42, density 450 → mass ≈ 139.65 kg, linear damping 0.02, angular damping 0.08, CCD on |

Material presets (density kg/m³, friction, restitution):

| Material | Density | Friction | Restitution |
|---|---|---|---|
| wood | 250 | 0.70 | 0.05 |
| crate | 180 | 0.65 | 0.06 |
| stone | 700 | 0.85 | 0.02 |
| ground | 1000 | 0.90 | 0.00 |
| projectile | 450 | 0.55 | 0.25 |

Dev test launcher arc: `{ x: 40, y: 7, z: 0 }`, max 3 concurrent test shots.

## 4. Architecture

- **`PhysicsWorld`** (`src/physics/PhysicsWorld.ts`): owns the single Rapier `World` and
  `EventQueue`. `loadRapier()` memoizes the dynamic import / WASM init. `step()` advances
  one fixed step and drains collision events to listeners; `createGround()` builds the
  fixed ground cuboid; `dispose()` frees the queue and world and clears the active-world
  guard.
- **`PhysicsConfig`** (`src/physics/PhysicsConfig.ts`): central tuning; re-uses the game
  loop's timestep constants so there is one time authority.
- **`CollisionGroups`** (`src/physics/CollisionGroups.ts`): packed 16-bit membership/filter
  groups (ground, structure, projectile, reserved environment/monkey). Decorative scenery
  is intentionally absent from physics.
- **`PhysicsSync`** (`src/physics/PhysicsSync.ts`): maps collider handles to entities and a
  dynamic list; `sync()` copies Rapier translation/quaternion into the visual each fixed
  step using pre-allocated vectors. Dynamic visuals are re-parented (via `Object3D.attach`)
  under an identity `physics-root`, so a child's local pose equals its world pose and the
  target group's `-90°` yaw cannot be applied twice. `reset()` restores registered poses
  and clears velocities; `unregister()` drops disposed bodies.
- **`DestructibleBlock`** (`src/entities/DestructibleBlock.ts`): builds a cuboid body from
  the visual's **world** transform (capturing the authored rotated layout), with
  kind-specific material and collision group.
- **`Projectile`** (`src/entities/Projectile.ts`): `DynamicProjectile` builds the shared
  coconut model and a CCD ball body; `dispose()` removes the body and frees the visual.
- **`PhysicsDebug`** (`src/physics/PhysicsDebug.ts`): dev-only `PhysicsTestLauncher` bound
  to T (fire) and R (reset).
- **`GameApp`**: creates the world before any physics entity, creates the ground and a body
  per authored piece, syncs, wires collision logging, and (dev only) installs the test
  launcher and a `window.__debug` inspection handle. `stop()` disposes in reverse order and
  returns synced visuals to the level for asset disposal.
- **`GameLoop`**: single rAF loop; clamped frame delta; `while (accumulator >= step &&
  steps < max)` calls the fixed update (physics step → sync → environment → camera); render
  at variable rate. No duplicate loops.

## 5. Verification (actual results)

Headless Chrome (CDP, 1920×1080) against `npm run dev`; results saved to
`tmp/m2-verify-results.json`.

| Test | Result |
|---|---|
| A. Init | gravity `(0,-9.81,0)`, `dt 0.01667`, solver 8, 22 bodies / 22 colliders / 22 entities / 19 dynamic; duplicate create rejected; step count advances. |
| B. Gravity/ground | Probe body falls from y=8, stops at y≈1.65 (half-extent atop ground), sleeps, `vy = 0`. |
| C. Stability | 601 steps over 10 s; max displacement **0**; 19/19 asleep; 0 below ground. |
| D. Projectile | 1 shot, mass 139.65 kg, CCD true, radius 0.42, `linvel (40,7,0)`; hits register (no tunneling). |
| E. Impact | **5** entities moved: top crate flung to x≈18.96 (landed on ground), front plank to the ground, two planks jostled; projectile contacts `{wood:2, crate:1, ground:1}`. |
| F. Sync | worst transform drift **0**, wrong-parent count 0, 3 static entities. |
| G. Cameras | side/isometric/orbit/POV distances-to-preset ≈ 0, FOV 40/42/45/60, exactly one active button each. |
| H. Reset/cleanup | T adds a body, R restores fort and returns to 22 bodies; 5 spawn/reset cycles stay at 23 bodies; `stop()` removes canvas/shell; reload returns 22 bodies. |
| Console | 0 console errors, 0 uncaught exceptions. |

Visual evidence (regenerated this session, `docs/screenshots/m2/`):
`m2-01-initial` (stable), `m2-02-projectile-inflight`, `m2-03-impact` (crate tipping),
`m2-04-falling`, `m2-05-after-impact` (crate on ground, coconut rolling),
`m2-06-settled`, `m2-07-pov-after-impact` (POV after collapse).

## 6. Changes made in this session

- `src/physics/PhysicsConfig.ts`: retuned the dev `testLauncher` arc from `(28, 5.6)` to
  `(40, 7, 0)` so the projectile strikes the upper platform squarely instead of glancing off
  the crossbeam corner — this produced the real collapse that the previous run lacked.
- `src/app/GameApp.ts`: moved the `window.__debug` inspection handle inside the
  `import.meta.env.DEV` block so production builds no longer expose internals (production
  bundle shrank accordingly).
- `src/core/GameLoop.ts`: corrected a stale comment claiming physics "will use" the step
  later.
- `tmp/m2-verify.mjs`: retuned screenshot timings for the faster arc (git-ignored).
- Docs: this report, `docs/MILESTONES.md`, `docs/ARCHITECTURE.md`.

## 7. Known issues / limitations (not M2 blockers)

- **Monkeys** are not physical: no monkey targets exist in `LEVEL_1_1`; `entities/Monkey.ts`
  is a placeholder. Monkey colliders belong with the M4 target work.
- The **loaded pouch coconut is a static visual**; there is no launch mechanic yet (M3).
  Only dev test shots are Rapier-driven today.
- **Stone pillars do not topple** under a normal shot — intended (they are ~2 t each and
  the projectile is ~140 kg); impacts dislodge the lighter wooden platform and crates, the
  unsupported components.
- The production build prints a single Vite chunk-size advisory (Three.js + Rapier bundle),
  pre-existing and non-blocking.

## 8. Git state

Branch `physics-engine-rigid-body`. M2 work was uncommitted at handoff; it is now verified
and committed as a single focused M2 commit (not pushed). M1 history and screenshots are
preserved.

## 9. Next task

Begin **M3 — slingshot mechanics**: pointer drag input, launch force/release, trajectory
preview, replacing the dev T/R harness with real mouse-driven firing on the loaded
projectile.
