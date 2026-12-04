# M5 Resume Report — Level Design Expansion & Gameplay Content

**Status: COMPLETE**  
Branch: `m5-level-expansion` (created from the finalized M4 state)  
Date: 2026-12-03

## 1. Summary

M5 expands the game from three levels to five playable levels with larger areas,
multiple independent structures, bridges, elevated platforms, mixed wood/stone
construction, and distributed monkey targets. All existing M1–M4 behaviour is
preserved: the same slingshot controls, physics, camera modes, scoring, stars,
victory/defeat flow, and teardown path are used. No M6 work was started.

The final build was played end-to-end with real pointer drags and real Rapier
projectiles. All five levels reach `victory` with three stars, and the defeat,
Replay, Next Level, final Play Again, and mid-flight reset paths were verified.

## 2. Changes

- `src/world/levelParts.ts` (new): reusable level builders — `block`, `monkeyAt`,
  `plinth`, `stoneGate`, `woodTower`, `crateStack`, `crate`, `wall`, `bridge`.
  All take world coordinates and convert through the target pivot/yaw, so the
  physics and rendering code did not change.
- `src/world/levels.ts`: five data-driven level configs (1-1 … 1-5), authored
  through the builders instead of ad-hoc piece arrays. Adds `playableArea` to
  each level.
- `src/world/createLevel.ts`: optional `playableArea`; computes final
  `level.bounds` from pieces, slingshot, monkey headroom, and playable-area
  corners.
- `src/camera/CameraController.ts`: `setLevelBounds()` and bounds-aware Side,
  Isometric, and Orbit presets. The POV preset and its mapping are unchanged.
- `src/app/GameApp.ts`: passes level bounds to the camera controller on every
  level load and keeps the existing teardown/rebuild lifecycle.
- `docs/`: this report, the level plan, architecture notes, and milestone entry.
- `docs/screenshots/m5/`: 18 real screenshots (see §9).

Historical M1–M4 gameplay, monkey, crate, POV camera, and scoring code was not
redesigned.

## 3. Final level inventory

| Level | Shots | Monkeys | Pieces | Static bodies | Dynamic bodies | Total bodies/colliders | Playable area (X × Z) |
|---|---|---|---|---|---|---|---|
| 1-1 Expanded Beginner | 5 | 3 | 21 | 3 plinths | 18 pieces + 3 monkeys | 25 | `-15..20.5 × -5.2..7.0` |
| 1-2 Multi-Structure | 5 | 4 | 27 | 4 plinths | 23 pieces + 4 monkeys | 32 | `-15..19.5 × -7.5..7.2` |
| 1-3 Mixed Materials | 6 | 5 | 25 | 4 plinths | 21 pieces + 5 monkeys | 31 | `-15..20.3 × -7.8..7.2` |
| 1-4 Split Structures | 6 | 5 | 29 | 4 plinths | 25 pieces + 5 monkeys | 35 (+1 live projectile) | `-15..22.3 × -6.5..7.0` |
| 1-5 Large-Scale Challenge | 8 | 6 | 45 | 5 plinths | 40 pieces + 6 monkeys | 52 | `-15..26.5 × -9.3..7.0` |

The total is 23 monkeys across five levels. Structures range from a single
central keep to two independent bridge groups plus a rear gate at
`x = 23.5`.

Final monkey distribution:

| Level | Monkeys |
|---|---|
| 1-1 | gate crate `(11, 0)`, right outpost `(18.2, 5.4)`, left crate stack `(5.4, -3.2)` |
| 1-2 | two gate planks `(9.9/12.1, 0)`, left bridge `(6.35, -5.6)`, right tower `(17, 5.6)` |
| 1-3 | two gate planks, gate crate `(11, 0)`, left tower `(4.5, -5.8)`, right tower `(17.5, 5.4)` |
| 1-4 | left tower `(4.5, -4.5)`, left bridge `(6.5, -4.5)`, two right-gate planks `(17.9/20.1, 0)`, central outpost `(13, 5.5)` |
| 1-5 | west tower `(4.5, -5.6)`, west bridge `(6.15, -5.6)`, gate crate `(12, 0)`, gate plank `(10.6, 0)`, east tower `(18, 5.5)`, rear crate `(23.5, -6.5)` |

Every monkey stands on a measured platform top and is visible from Side,
Isometric, and Orbit. No target is fully enclosed by structure.

## 4. Real-projectile playtest (final)

Harness: `tmp/m5-playtest.mjs` over Chrome DevTools Protocol at 1280×720. Shots
are dispatched as real mouse down/move/up drags on the coconut; the aim solver
only computes the drag pixels, and the projectile, collisions, eliminations,
score, and victory are produced by the running game. Targets are re-read live
for moving pieces.

| Level | Shots used | Monkeys defeated | Score | Stars | Result |
|---|---|---|---|---|---|
| 1-1 | 3 / 5 | 3 / 3 | 3,500 | ★★★ | victory |
| 1-2 | 3 / 5 | 4 / 4 | 4,500 | ★★★ | victory |
| 1-3 | 3 / 6 | 5 / 5 | 5,750 | ★★★ | victory |
| 1-4 | 4 / 6 | 5 / 5 | 5,500 | ★★★ | victory |
| 1-5 | 6 / 8 | 6 / 6 | 6,500 | ★★★ | victory |

Log: `tmp/m5-playtest-final.log`; structured results: `tmp/m5-playtest.json`;
zero runtime exceptions or console errors.

Tuning performed during playtesting:

- 1-1 right outpost moved outward to `z = 5.4` (playable `maxZ = 7.0`), because
  its line of fire grazed the central gate crossbeam.
- 1-2 right tower moved to `z = 5.6`, for the same reason.
- 1-5 east tower moved to `z = 5.5`; 1-5 shot limit raised from 7 to 8 after a
  gate monkey survived a direct hit in one sequence, so the level always has a
  fair retry. The final run finished in 6 of 8.
- Star thresholds were re-checked and left unchanged; every level awards three
  stars at its verified score, and one star always equals victory.

## 5. Physics validation

`tmp/m5-smoke.mjs` loads each level, waits 10 s untouched, and measures piece and
monkey AABBs, body/collider counts, occupancy, and drift.

| Level | Bodies | Colliders | Expected | AABB overlaps >3 cm | Max drift after 10 s | Awake bodies | Quiet |
|---|---|---|---|---|---|---|---|
| 1-1 | 25 | 25 | 25 | 0 | 0.0247 m | 0 | true |
| 1-2 | 32 | 32 | 32 | 0 | 0.0241 m | 0 | true |
| 1-3 | 31 | 31 | 31 | 0 | 0.0248 m | 0 | true |
| 1-4 | 35 | 35 | 35 | 0 | 0.0245 m | 0 | true |
| 1-5 | 52 | 52 | 52 | 0 | 0.0247 m | 0 | true |

- No interpenetration, floating pieces, duplicate colliders, or unexpected
  bodies. Body and collider counts exactly match the authored content plus the
  single ground collider.
- All dynamic bodies fall asleep; no structure is artificially frozen.
- Bridges rest on equal-height supports; towers and crate stacks sit on fixed
  plinths with exact top contact.
- Real-shot impacts produce cascades and eliminations without tunneling; the
  projectile uses CCD as in M2.
- 15 consecutive level loads (three cycles of all five levels) produced exact
  body/collider counts each time, a single ground collider, no projectiles left
  over, and detached old level groups.

## 6. Lifecycle and outcome validation

`tmp/m5-lifecycle.mjs` (results: `tmp/m5-lifecycle.json`):

- **Victory / Replay:** victory overlay shows three stars and the expected
  score; Replay returns to `ready`, shots `0`, defeated `0`, correct body count,
  overlay hidden, old level group detached.
- **Next Level:** advances 1-1 → 1-2 with `maxShots = 5`, fresh targets, side
  camera, and 32 bodies.
- **Mid-flight reset:** a shot is released, confirmed active, then level reset;
  the new level has `shots = 0`, no projectiles, and the exact body count.
- **Defeat:** five real shots fired into open sand exhaust 1-1's ammo; status
  becomes `defeat`, the overlay shows the defeat variant with zero stars and
  zero remaining shots. Replay resets the level.
- **Final level:** 1-5 victory shows "All Levels Complete", three stars, score
  `8,000` in the accelerated debug-drop check, `Play Again` visible and
  `Next Level` hidden; Play Again restarts 1-5 at `ready`.

The debug-drop path is used only to reach victory quickly for lifecycle checks;
scoring from real shots is covered by the §4 playtest.

## 7. Camera validation

Camera click-through was exercised for all four modes on every level.

| Level | Side camera Z (FOV 40) | Isometric position | Orbit distance | POV |
|---|---|---|---|---|
| 1-1 | 37.22 | (35.64, 37.17, 37.56) | ~44.4 | fixed `(-22, 6.1, 0)`, FOV 60 |
| 1-2 | 36.60 | (35.01, 36.70, 36.36) | ~43.2 | unchanged |
| 1-3 | 37.25 | (36.23, 37.83, 37.12) | ~44.1 | unchanged |
| 1-4 | 38.69 | (38.15, 38.38, 38.70) | ~45.9 | unchanged |
| 1-5 | 42.13 | (44.38, 42.72, 41.90) | ~49.9 | unchanged |

- Side, Isometric, and Orbit shift their look-at centre and pull back with the
  level's computed bounds, so the largest level is fully framed in Side and
  Isometric.
- Orbit remains user-controlled (rotation and zoom), with bounds-adapted target
  and starting distance; `OrbitControls` is enabled only in orbit mode.
- POV keeps the established first-person framing and is not required to show
  every distant structure. The M4 accepted limitation (rearmost monkey partly
  hidden by the centre crate in centred POV) still applies to 1-1/1-2/1-3 and
  is not claimed as fixed.

## 8. Performance / resource notes

Measured at 1280×720 from the playtest snapshots:

| Level | Peak draw calls | Peak triangles | Peak bodies/colliders |
|---|---|---|---|
| 1-1 | 385 | 100,694 | 25 |
| 1-2 | 422 | 115,786 | 32 |
| 1-3 | 490 | 130,562 | 31 |
| 1-4 | 496 | 129,258 | 36 |
| 1-5 | 594 | 147,878 | 52 |

- Geometry and materials are reused through the builders; no per-frame geometry
  allocation was added.
- Dynamic bodies sleep after settling, so the idle simulation cost drops.
- 15 reload cycles showed no body, collider, or scene-group growth.
- Draw calls peak at 594 on the largest level's initial wide view; this is the
  main M6 optimization target if needed (material/geometry merging), not a
  correctness issue. The production build keeps its existing chunk-size
  advisory for the Three.js/Rapier bundle.

## 9. Screenshots

All files are real captures from the running build in `docs/screenshots/m5/`:

- `01-level-1-1-full-layout.png`, `02-level-1-1-isometric.png`
- `03-level-1-2-full-layout.png`, `04-level-1-2-isometric.png`
- `05-level-1-3-full-layout.png`, `06-level-1-3-isometric.png`
- `07-level-1-4-full-layout.png`, `08-level-1-4-isometric.png`
- `09-level-1-5-full-layout.png`, `10-level-1-5-isometric.png`
- `11-level-1-5-orbit-overview.png` (largest level, orbit)
- `12-pov-aiming-level-1-1.png` (POV aim with draw bar and trajectory)
- `13-chain-reaction-level-1-4.png` (bridge/left-group cascade in progress)
- `after-level-1-1-victory.png` … `after-level-1-5-victory.png`

Victory panels confirm the scores and three-star ratings listed in §4; the 1-5
panel shows the all-levels-complete state.

## 10. Build and reproduction

- `npm run build` passes (`tsc` + `vite build`), with only the existing
  chunk-size advisory.
- Dev verification requires `npm run dev`, a headless Chrome with
  `--remote-debugging-port=9222`, then:
  - `node tmp/m5-smoke.mjs` — structure/stability/camera survey.
  - `node tmp/m5-playtest.mjs` — real-shot playthrough + screenshots.
  - `node tmp/m5-lifecycle.mjs` — Replay/Next/reset/defeat/final checks.

## 11. Remaining limitations

- **M4 user-accepted POV occlusion** of the rearmost monkey in 1-1/1-2/1-3 is
  unchanged and deliberately not fixed in M5.
- POV intentionally frames the main firing lane; distant side/rear structures on
  1-4/1-5 are not all visible from POV at once (Side/Isometric/Orbit show them).
- Some decorative palms can overlap parts of far structures in the default Side
  view; the structures and monkeys remain visible, and Isometric/Orbit provide
  unobstructed overviews. No monkey is fully hidden.
- Lifecycle outcome tests use debug monkey drops to reach victory quickly; player
  scoring is validated separately with real projectiles.
- M5 uses procedural geometry only; audio, final character/prop models, and
  effects remain M6 work.
