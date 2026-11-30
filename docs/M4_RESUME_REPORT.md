# M4 Resume Report — Gameplay, Monkey Targets, Scoring & Level Progression

**Status: COMPLETE.**
Branch: `m4-gameplay` (created from the M3 checkpoint `73ee339`).
M1/M2/M3 behavior is preserved; M4 layers targets, scoring, win/lose, and
progression on top of the existing physics and slingshot systems.

## Preflight (before M4 implementation)

- `git status --short --branch`: clean on `m3-slingshot-mechanics` except an
  untracked `.qoder/` tool folder (left untouched, never staged).
- `npm run build` (baseline): **passes** — TypeScript + Vite, one chunk-size
  advisory only (three/rapier bundle).
- Existing systems confirmed present and wired: `PhysicsWorld`, `PhysicsSync`,
  `PhysicsConfig`, `CollisionGroups` (MONKEY reserved), `LevelState`,
  `SlingshotController`, `TrajectoryPreview`, `HUD`, `CameraSelector`.
- `src/entities/Monkey.ts` was an empty placeholder; `LevelState` had no
  level-level status; `GameApp` built the level once and never rebuilt it.

## Batches

1. Preflight + report. `[x]`
2. Monkey entity + collider + defeat detection. `[x]`
3. Scoring, TargetManager, GameSession, LevelState status. `[x]`
4. Data-driven levels 1-1 / 1-2 / 1-3. `[x]`
5. HUD + result overlays + GameApp level loading/teardown/progression. `[x]`
6. Build, browser verification, screenshots, docs, commit. `[x]`

## What was implemented

### Targets (Phase 2–3)

- `entities/Monkey.ts`: stylised procedural monkey built around a Rapier capsule
  on the `MONKEY` collision layer (collides with ground, structure, projectiles,
  and other monkeys). States: `ACTIVE → HIT → FALLING → DEFEATED` (HIT may
  recover). Contact alone only triggers a hit reaction; a monkey is eliminated
  only when it drops `2.0 m` below spawn or shifts `3.4 m` horizontally. The
  transition to `DEFEATED` is reported once and greys the model.
- Placement is data-driven via `LevelConfig.monkeys`; `GameApp` maps authored
  coordinates through the target group's world matrix so the feet rest on the
  platform. No level coordinates live in `Monkey.ts`.
- `gameplay/TargetManager.ts`: stable ids, defeated/remaining counts, and
  at-most-once defeat events. Rendering and UI read from it; the session reacts.

### Scoring (Phase 4)

- `gameplay/Scoring.ts` documents and implements
  `score = defeatedMonkeys × pointsPerMonkey + unusedShots × unusedShotBonus`
  (bonus on victory only). Each monkey id is awarded once; the bonus is
  finalised once. Stars come from per-level score thresholds so the rating
  reflects ammunition efficiency, not just winning.

### Win / lose and progression (Phases 5–6, 8)

- `LevelState` keeps the M3 interaction phase and adds
  `loading/ready/playing/resolving/victory/defeat`; `canAim` refuses input once
  the level is over.
- `gameplay/GameSession.ts` polls targets each fixed step. Victory waits until
  no projectile is active and the world is quiet (7 s hard cap); defeat is only
  considered after ammo is exhausted and waits for the same settled condition.
- `world/levels.ts` + `createLevel(config)` define three data-driven levels:
  - `1-1` intro: 3 monkeys, 5 shots, stars `3000/3250/3500`.
  - `1-2` intermediate: 4 monkeys, 5 shots, stars `4000/4250/4500`.
  - `1-3` advanced: 5 monkeys, 6 shots, stars `5000/5250/5500`.
- `GameApp.loadLevel/teardownLevel`: build the level group, block bodies,
  monkeys, and gameplay systems; on unload dispose the session and slingshot,
  re-parent synced visuals under the old level group, unregister every level
  entity, remove every level body from the Rapier world, then dispose the group.
  The environment, ground collider, and UI persist (no duplicates/leaks).
- Camera resets to the side view on load but remains user-switchable afterwards.
- Session best scores are kept across levels; per-level score resets on reload.

### UI (Phase 7)

- `ui/HUD.ts`: level, shots used/max, targets defeated/total, score, power meter.
- `ui/ResultOverlay.ts` + CSS: one reusable card. Victory: stars, score, targets,
  shots left, Replay, and Next Level only when another level exists (final level
  shows "All Levels Complete" and Play Again). Defeat: Level Failed, score,
  Retry, no stars. Buttons disable while a transition is pending so Next/Retry
  cannot fire twice.

## Key files

Added: `src/world/levels.ts`, `src/gameplay/TargetManager.ts`,
`src/gameplay/Scoring.ts`, `src/gameplay/GameSession.ts`,
`src/ui/ResultOverlay.ts`, `docs/M4_RESUME_REPORT.md`,
`docs/screenshots/m4/*`.
Modified: `src/entities/Monkey.ts`, `src/gameplay/LevelState.ts`,
`src/gameplay/SlingshotController.ts`, `src/physics/PhysicsSync.ts`,
`src/camera/CameraController.ts`, `src/world/createLevel.ts`, `src/ui/HUD.ts`,
`src/app/GameApp.ts`, `src/styles/main.css`, `docs/ARCHITECTURE.md`,
`docs/MILESTONES.md`.

## Verification (Phases 11–13)

`npm run build` **passes** (TypeScript + Vite; one chunk-size advisory only).

Headless Chrome over CDP at 1280x720 (`tmp/m4-verify.mjs`,
`tmp/m4-verify.out.txt`): **56 assertions pass, zero console errors/exceptions.**

- Boot: level 1-1, 3 monkeys visible with full meshes and correct perch heights,
  all `ACTIVE`, status `ready`, side camera, single HUD/selector/overlay, one
  ground collider, 25 bodies matching `1 ground + 21 pieces + 3 monkeys`.
- Real side-view drag: aiming true, power meter and trajectory preview visible;
  release consumes one shot, status `playing`, one projectile, and the fort
  moves (max displacement `5.95 m`) — M3/M2 regression intact.
- At-most-once scoring: dropping one monkey defeats it once; dropping it again
  leaves the score at `1000` and counts unchanged.
- Victory 1-1: all three defeated → overlay "Level Complete", `4,000` score
  (`3×1000 + 4×250`), 3 stars, Next Level enabled, Replay offered; HUD matches.
- Progression: Next loads 1-2 (4 monkeys, reset shots/score, overlay hidden,
  side camera). Body count `22 = 1 ground + 17 pieces + 4 monkeys`; one scene
  level; session score preserved at `4,000`.
- Camera regression: isometric/side switching works; switching camera mid-aim
  cancels the draw.
- Defeat 1-2: five real shots aimed high exhaust ammo (`out-of-ammo`), no
  targets defeated, status resolves to `defeat`; overlay "Level Failed", Retry,
  no stars, no unused-shot bonus.
- Retry: reloads 1-2 with 0 shots/0 score, 4 monkeys, one scene level, one
  ground, and an identical body count (`22`) — no leak.
- Final level 1-3: 5 monkeys visible; victory shows "All Levels Complete",
  score `6,500` (`5×1000 + 6×250`), 3 stars, Next hidden, Play Again only;
  victory occurred only once the world was quiet.
- POV regression: POV drag shows power + preview and fires a shot.

Screenshots in `docs/screenshots/m4/`:
`01-level-1-1` (monkeys + HUD), `02-aim-preview` (trajectory + power),
`03-victory-1-1`, `04-level-1-2`, `05-defeat-1-2`,
`06-level-1-2-retry`, `07-level-1-3`, `08-victory-1-3-final`.

## Edge cases handled (Phase 10)

- Aiming refused while loading/resolving/victory/defeat; grabs rejected with no
  ammo; camera switch, blur, pointer cancel, and tab hide abort a draw without
  spending a shot.
- Victory/defeat never fire while a projectile is active or the world is moving
  (with a 7 s safety cap); projectile culling prevents endless non-quiet states.
- One overlay instance for the whole session; transition buttons are
  double-click guarded; camera controls remain usable beside the overlay.
- Teardown unregisters bodies before disposal, re-parents synced visuals so the
  level's disposal pass frees them, and preserves the environment and ground.
- Async physics start is guarded; a level-load guard prevents re-entrant loads.

## Resources and limitations

- Repeated level loads keep entity/collider/body counts exact (verified), and
  disposed geometries/materials are released through the level disposal pass.
- Automated elimination uses the dev-only `window.__debug.dropMonkey` helper for
  deterministic outcomes; real slingshot impacts were verified separately to
  move the fort. Production builds contain neither the debug handle nor the
  test launcher.
- Audio, particles, and final art remain M5. The build reports one chunk-size
  advisory for the three/rapier bundle (unchanged from earlier milestones).

## Git

- Commit message: `feat: implement gameplay and level progression`.
- Local only — **not pushed**. `.qoder/` is excluded from staging.

---

# M4 Visual Correction — Monkey and Obstacle Facing Direction

**Status: COMPLETE.** Follow-up on the M4 checkpoint; no gameplay, scoring,
camera, or environment behavior was changed.

## Gameplay direction

The slingshot sits at world `(-13, GROUND_Y, 0)` and fires along **+X**; the fort
is centred at `x = 11`. The shooter therefore looks along **+X** and every
target's meaningful front should point at approximately world **−X**.

## What was actually wrong

Measured with world quaternions in headless Chrome before editing (all three
levels, every instance):

- **All 12 monkeys** (3 in 1-1, 4 in 1-2, 5 in 1-3) were wrong. The model's front
  is its local **+Z** (belly patch, face mask, muzzle, nose, and eyes all sit at
  positive local Z). With no `facing` authored, `facing` defaulted to `0`, so the
  world forward was **`(0, 0, 1)`**. Every monkey stands on the `z = 0` lane, so
  `D = normalize(S − T) = (-1, 0, 0)` and **`dot(targetForward, D) = 0`**.
  Their Rapier body quaternions matched the visuals, so the bodies were equally
  wrong; this was not a visual-only mismatch.
- **Structural pieces were already correct.** Pieces are authored in the target
  group, which carries a **−π/2** yaw. Local +Z (the fort's designed front:
  front step, front plank, crate X-brace) therefore maps to world **−X**.
  Measured `dot(forward, −X)` was **1.0000** for foundations, steps, pillars,
  crossbeams, and planks. Crates measured **0.9759–0.9968** in 1-1 and
  0.9950–0.9968 in 1-2/1-3, entirely from the intentional authored yaw jitter
  (0.08–0.22 rad).
- Loose stones and plain wood blocks are symmetric boxes. Their irregular
  authored yaw has no front, so they were left untouched. The slingshot,
  environment, launch axis, and banner were not rotated. (The flat, double-sided
  banner flag is deliberately turned to read from the side camera and has no
  collider; it is decor, not a directional obstacle.)

## Fix

- `entities/Monkey.ts` now exports `yawToward(origin, point)`, which returns
  `atan2(dx, dz)` — the yaw that turns the model's local +Z toward a world point.
  `MonkeySpawn.facing` is now **required** so no caller can silently fall back to
  a +Z-facing default.
- `app/GameApp.ts` derives each monkey's facing from the level's actual slingshot
  world position: `facing = placement.facing ?? yawToward(feet, slingshotWorld)`.
  The explicit per-placement `facing` override is preserved for future levels.
- The same yaw feeds **both** the Three.js visual rotation and the Rapier body
  quaternion in the `Monkey` constructor, so physics and rendering stay in sync.
  No post-hoc visual-only rotation, no parent-group edits, no double yaw.
- World positions, scales, capsule dimensions, and collider placement are
  unchanged. Only the yaw changed.

## Applied rotation and measured result

Every monkey received **`rotation.y = -π/2` (−1.5708 rad)**. Derived yaw equals
−π/2 exactly because all authored monkey positions lie on the `z = 0` lane.

| Level | Monkeys | Before: F / D / dot | After: F / D / dot | Body·visual |
|---|---|---|---|---|
| 1-1 | 3 | `(0,0,1)` / `(-1,0,0)` / **0** | `(-1,0,0)` / `(-1,0,0)` / **1.0000** | 1.0000 |
| 1-2 | 4 | `(0,0,1)` / `(-1,0,0)` / **0** | `(-1,0,0)` / `(-1,0,0)` / **1.0000** | 1.0000 |
| 1-3 | 5 | `(0,0,1)` / `(-1,0,0)` / **0** | `(-1,0,0)` / `(-1,0,0)` / **1.0000** | 1.0000 |

Crate front check (decorated X-brace, `dot(forward, −X)`): 1-1
`0.9759 / 0.9838 / 0.9888 / 0.9928 / 0.9928 / 0.9968`; 1-2 `0.9950`; 1-3
`0.9968` — all facing the shooter side within the authored jitter. (Against the
per-crate `D` vector the off-lane 1-1 crates read 0.9145–0.9988 because their
`D` is angled while the fort front is a single plane; that is geometry, not a
facing error.)

## Verification

Headless Chrome (CDP) at 1280x720, real camera-selector buttons:

- **39/39 assertions pass, zero console errors/exceptions.**
- All three levels load `ready` with all monkeys `ACTIVE`, upright, unit scale,
  `dot = 1.0000`, and body/visual yaw agreement `1.0000` at every spawn.
- All four camera modes activate the correct button in every level: Side,
  Isometric, Orbit, POV.
- Gameplay regression: real side-view drag shows aim, draw meter, and trajectory
  preview; release spends one shot, sets `playing`, and moves the fort by
  **3.73 m** (M2/M3 destruction intact). Monkey body/visual sync stays exact
  after impact. POV drag shows aim/power/preview and fires a shot.
- `npm run build` passes (TypeScript + Vite; only the known chunk-size
  advisory).

Screenshots: `docs/screenshots/m4/orientation/`
`01–04` level 1-1 side/isometric/orbit/POV, `05–08` level 1-2,
`09–12` level 1-3, `13` side aim preview, `14` POV aim preview.
POV is the key check: all visible monkey faces now look back at the shooter.
