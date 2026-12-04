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

---

# POV Camera Distance Adjustment

**Status: COMPLETE.** Only the POV camera preset changed; world geometry,
orientations, gameplay state, and the other three camera presets are untouched.

## Measured problem (1280x720)

The POV eye sat 6 units behind the slingshot at `(-19, 6.1, 0)`. The loaded
coconut rested at screen `y = 570` with its lower edge at `y = 623`, leaving only
~150 px below it. The POV virtual mapping needs 230 px of downward drag for a full
draw, so a pointer inside the viewport could only reach **65.8% draw**. The pouch
also moved toward and below the camera: at the viewport limit the coconut centre
was at `y = 727` (entirely off-screen) and at true full draw `y = 883`.

The pointer mapping itself was consistent; the camera was simply too close for
the pull to stay in frame. Framing candidates from `x = -20.5` to `-22` were
rendered and measured before choosing the minimum that solves it: `-20.5` still
left the full-draw coconut partly outside the frame (bottom `748`), and `-21`
fitted the viewport but put the coconut centre behind the HUD. **`x = -22`** (3
units farther back) leaves both the drag and the projectile fully visible.

## Change

- `cameraPresets.ts` POV position: `[-19, 6.1, 0]` → **`[-22, 6.1, 0]`**. The eye
  stays on the lane centreline (`z = 0`, `y = 6.1`), the look-at target
  `(11, 5, 0)`, FOV 60°, and adaptive framing are unchanged. No input-mapping
  values were altered.
- Both fork arms remain in the foreground (tips at `x = 564.5 / 715.5`,
  `y = 445.8` at rest), and the fort, gate, crates, and all monkeys remain
  visible through the fork opening.

| Metric | Before (`x = -19`) | After (`x = -22`) |
|---|---|---|
| Rest coconut centre / bottom (px) | 570 / 623 | 484 / 517 |
| Full-draw coconut centre / bottom | 883 / 985 (off-screen) | 592 / 639 (on-screen) |
| Viewport-limited pointer drag | 149 px → 65.8% draw | 230 px → 100% draw |
| Full-draw drag endpoint | — | `y = 714` (< 720) |

## Validation

Headless Chrome (CDP) at 1280x720, real pointer input: **13/13 assertions pass,
zero console errors.**

- POV rest: preset is `(-22, 6.1, 0)`; coconut fully on screen.
- Full downward drag: the 230 px gesture fits the viewport, reaches
  `drawRatio = 1.0`, the POV power meter and trajectory preview appear, both
  bands stretch to the pouch (`scale.y > 2.4`), and the coconut stays visible
  (centre `y = 592`, bottom `639`).
- Release: shot consumes ammo and launches; measured velocity 160 ms after
  launch is `(39.24, 4.96, 0)` — down the +X lane with upward pitch (initial
  ~40 m/s at 10° before gravity). The preview is driven by the same vector.
- Side, Isometric, and Orbit presets still settle exactly at
  `(0.5, 7.2, 34)`, `(27.6, 29.5, 29.6)`, and `(26, 16, 36)`.
- `npm run build` passes (TypeScript + Vite; only the known chunk-size
  advisory).

---

# M4 Finalization & Release Checkpoint (2026-12-02)

## Audit summary

- Repository: `monkey-sling`, branch `m4-gameplay` (base `master`).
- M4 commits present before finalization: `986c8c5` (M4 gameplay/targets/
  progression), `31ca2b8` (monkey & crate orientation), `4bebbe9` (POV camera
  moved back for full draw range).
- Working tree at audit start: only `.qoder/` untracked (workspace metadata),
  no uncommitted source changes, no diff whitespace errors. No user work was
  reset, discarded, or rewritten.
- All M1–M3 authorities (`AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`,
  `docs/MILESTONES.md`, `package.json`) were read before changes.
- Result of the audit: orientation (`31ca2b8`) and POV distance (`4bebbe9`)
  already satisfied the finalization requirements; no additional gameplay
  code fixes were needed. This checkpoint therefore adds verification
  evidence, screenshots, and documentation only.

## Issue A — monkey and obstacle orientation

Measured live from world matrices after every level loaded (not by applying or
inspecting one Euler angle):

| Check | Result |
|---|---|
| Monkey visual forward (`local +Z` through world quaternion) | `(-1, 0, 0)` for all 12 monkeys across 1-1/1-2/1-3 |
| `dot(forward, normalize(slingshot − monkey))` | `1.0000` for all 12 |
| Rapier body forward vs. visual forward | `bodyDot = 1.0000` for all 12 |
| Upright and uniform scale | true for all 12 |
| Directional crate front vs. incoming `−X` | min dot `0.9759` (1-1), `0.9950` (1-2), `0.9968` (1-3) |
| Stone/wood blocks | symmetric, not re-oriented |

- Positions, scale, and colliders were not changed; only the authored yaw
  (visual + body) makes the decorated front face the slingshot.
- The fort group keeps its `-PI/2` yaw, so authored level-local `+Z` maps to
  world `-X`; there is no whole-level rotation.

## Issue B — POV camera distance and drag range

Final POV preset: eye `(-22, 6.1, 0)`, look-at `(11, 5, 0)`, FOV `60`
(adaptive widening capped at `74`), i.e. 9 units behind the slingshot on the
lane centreline.

At 1280x720, with real CDP pointer input:

| Metric | Measured |
|---|---|
| Loaded coconut centre / bottom | `y = 484` / on-screen |
| Downward drag available | `230 px` (endpoint `y = 714` < `720`) |
| `drawRatio` at drag end | `1.0` |
| Full-draw coconut centre / bottom | `y = 592.1` / `639` |
| Band lengths at full draw | `3.829 / 3.829` |
| Pouch follow error | `0.000` |
| Power meter + trajectory preview | both visible |
| Launch velocity (measured) | `(39.29, 5.62, 0)` m/s — `+X` with upward pitch |

The pointer mapping was validated as part of this and required no change:
virtual mapping (vertical drag → draw/pitch, horizontal → lateral yaw) still
produces a full-power draw inside the viewport. Side, Isometric, and Orbit
presets remain exactly `(0.5, 7.2, 34)`, `(27.6, 29.5, 29.6)`, `(26, 16, 36)`.

## Slingshot geometry verification

| Check | Result |
|---|---|
| Fork arms | 2 cylinders, axes included angle `56.7°` (36.7° + intended 20°) |
| Left/right symmetry about the lane | deviation `0` |
| Pouch centred between tips | error `0` |
| Projectile/fork clearance at rest | `1.188 m` |
| Slingshot group yaw | `0` (firing down `+X`) |
| Bands | attach to pouch, no rebuild during drag |

No approved geometry was modified.

## Gameplay validation

Live headless-Chrome run at 1280x720 with real mouse and touch input:
**54/54 assertions pass, zero console errors.**

| Area | Verified result |
|---|---|
| Monkey hit/defeat | projectiles contact monkeys; defeat only on displacement; each monkey defeats at most once |
| Falling blocks | a full-power shot moved 4 blocks up to `6.09 m`, defeated all 3 monkeys with 29 monkey/structure contacts and 0 projectile-monkey contacts (targets eliminated by collapsing blocks) |
| Scoring | `defeated × 1000 + unusedShots × 250`; duplicate drop did not double-award; 1-1 victory `4,000`, 3 stars, 4 shots left |
| Victory | requires all targets + settled physics (or documented `7 s` cap); overlay shows stars/score/targets/shots, Replay and Next Level |
| Defeat | only after ammo exhaustion + settle; 1-2 defeat `0` score, `0/4` targets, 5 shots, Retry only |
| Level transitions | Next → 1-2 keeps session best `4,000`; final 1-3 victory `6,500`, "All Levels Complete", Play Again |
| Ammo/state reset | Retry and Play Again reset shots, bodies, score; no leaks |
| Body counts | 1-1 `25`, 1-2 `22`, 1-3 `25` (ground + pieces + monkeys), plus only live projectiles |
| Touch | touch draw and launch produce a real shot |
| Settled end | shot-free final 1-3 ends with 0 active projectiles and quiet world |

## M1–M3 regressions

- Four camera modes settle at their exact presets; orbit controls only in
  Orbit mode; transitions still cancel aiming.
- Side-view mouse aim: power meter, trajectory preview, and real Rapier
  launch unaffected.
- Collisions, destruction, band stretching, pouch tracking, reload timing,
  ammo consumption, and out-of-ammo rejection all still work.
- `T`/`R` dev test keys remain dev-only and unchanged.

## Visual evidence

Twelve screenshots were captured from the running app and manually inspected:
`docs/screenshots/m4/final/`

| File | Content |
|---|---|
| `01-level-1-1-side.png` | 1-1 side view |
| `02-level-1-1-pov.png` | 1-1 POV at rest |
| `03-level-1-1-monkeys-facing.png` | 1-1 monkey facing / front detail |
| `04-level-1-1-isometric.png` | 1-1 isometric overview |
| `05-level-1-2-orientation.png` | 1-2 target orientation |
| `06-level-1-3-orientation.png` | 1-3 target orientation |
| `07-pov-max-draw.png` | POV at full draw (bands, pouch, power, preview) |
| `08-projectile-impact.png` | successful projectile impact |
| `09-victory.png` | victory overlay with stars |
| `10-defeat.png` | defeat overlay |
| `11-level-1-2-monkeys-facing.png` | 1-2 monkey facing |
| `12-level-1-3-monkeys-facing.png` | 1-3 monkey facing |

Inspected for facing, clipping, occlusion, UI overlap, and composition.
No monkey, crate, or UI element renders backward, and no geometry intersects
the fork or the projectile at rest.

## Known limitations

### User-Accepted Visual Limitation

- **POV rear-monkey occlusion (accepted by the user, 2026-12-02).** In the
  centred POV, the rearmost monkey in 1-1/1-2/1-3 is partially hidden behind
  the top centre crate. The monkey is authored only ~0.35 m behind the crate,
  so no practical first-person camera offset can expose it; moving a target
  or crate is out of scope.
- **This is not a passed check.** The Phase 2 "all monkeys visible in POV"
  criterion remains unverified and is excluded from the verified-criteria list
  by explicit user acceptance. It is not claimed as working.
- Side, Isometric, and Orbit show all 12 monkeys across the three levels. In
  POV the complete fort, loaded projectile, both fork arms, and the full draw
  range remain visible.

### Other notes

- At maximum POV draw the coconut sits close to the power-meter band; both
  remain legible at 1280x720.
- The full-power 1-1 shot can win while the last coconut is still in flight;
  victory then resolves through the documented `7 s` hard cap rather than
  the quiet-world condition. This is intended behavior, and the stricter
  settled condition is verified on a shot-free level end.

## Build and runtime

- `npm run build` (tsc + Vite): **passes**, 87 modules, built in 804 ms.
  Only the pre-existing >500 kB chunk-size advisory (Rapier + asset payload);
  no errors.
- `npm run dev` served the app on port 5173 throughout validation with no
  runtime console errors.
- No duplicate frame loops, body leaks, duplicate target registration, stale
  collision references, or broken level transitions were observed.

## Git checkpoint

- Checkpoint commit on `m4-gameplay`: **`fix: finalize M4 gameplay orientation
  and POV`** (`36b2f6e`), containing only the updated M4 documentation and the
  new `docs/screenshots/m4/final/` set.
- Status-correction and user-acceptance docs commits follow it; together they
  record the open POV criterion and the user's acceptance.
- `.qoder/` left untracked and unstaged; no unrelated files staged.
- History not rewritten; nothing pushed.

## Status

**M4 — FINALIZED; APPROVED BY THE USER (2026-12-02) WITH ONE ACCEPTED VISUAL
LIMITATION.**

**Verified criteria (passed):**
- Monkey and directional-crate facing, with world-space and body/visual yaw
  agreement measured in all three levels.
- Final POV camera distance and full draw range, including bands, pouch,
  power meter, trajectory preview, and real Rapier launch.
- Gameplay, scoring, at-most-once defeat, victory/defeat resolution,
  progression, Retry/Next/Play Again, level load/reset/teardown, touch input,
  and all four cameras.
- 54/54 finalization assertions with zero console errors; `npm run build`
  passes.

**Accepted limitation (not a passed test):**
- The "all monkeys visible in the centred POV" criterion did not pass: the
  rearmost monkey is partially hidden behind the centre crate. The user
  reviewed and accepted this visual limitation on 2026-12-02. It is not counted
  as a verified criterion and is not claimed as working.
- Side, Isometric, and Orbit show all monkeys; the POV retains the complete
  fort, loaded projectile, both fork arms, and full draw range.

No blocking defects remain. **M5 (Visual Polish & Asset Production) is next and
has not been started.**
