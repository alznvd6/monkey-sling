# M5 Level Design Plan

## Purpose

M5 expands the playable content before M6 visual polish: larger areas, multiple
structures, varied obstacles, and distributed monkey targets across five levels.
M1–M4 systems stay authoritative: Rapier owns dynamic transforms, level content
is data-driven, and camera changes never touch simulation.

## Current level analysis (M4 baseline)

| Level | Shots | Monkeys | Pieces | Layout |
|---|---|---|---|---|
| 1-1 | 5 | 3 | 21 | One central stone gate/fort at `x = 11`, side crates, loose stones |
| 1-2 | 5 | 4 | 17 | Central gate plus two short flanking pedestals |
| 1-3 | 6 | 5 | 19 | Taller central gate plus two stone side towers |

- All three levels occupy roughly `x = 5.5..18.5`, `z = -5.5..5.5`.
- The slingshot sits at `x = -13`; the projectile fires toward `+X`.
- The target group is centred on `(11, 0)` with a `-90°` yaw, so authored level
  `Z` maps to world `X` and authored `X` maps to world `Z`.
- Dynamic pieces are ordinary Rapier cuboids with wood/crate/stone densities;
  only foundations are fixed. Decorative trim has no collider.
- Side camera at `z = 34`, FOV 40, frames roughly `x = -19.5..24.5` at the lane.
  Isometric and Orbit frame the whole current fort. POV eye is fixed at
  `(-22, 6.1, 0)` looking down `+X`.
- Scoring: `defeated × 1000 + unused shots × 250`; three-star thresholds are
  per level. Level lifecycle rebuilds all bodies and targets on every load.

## World authoring convention

Level builders are authored in **world coordinates** and converted through the
target transform:

- `x`: firing direction, toward `+X`.
- `y`: metres above the island plateau (`GROUND_Y = 1.4`).
- `z`: lateral/depth axis; negative/positive offsets create foreground/background.

`levelParts.ts` converts world centres and dimensions into the target-local
coordinate system used by `createLevel`. Builders return `LevelPiece` data, so
`createLevel` and physics creation remain unchanged.

Reusable builders:

- `plinth` — fixed stone base.
- `stoneGate` — two tapered stone pillars, wood crossbeam, and three planks.
- `woodTower` — stacked wood body with an overhanging platform.
- `crateStack` — stacked crates with alternating yaw.
- `bridge` — plank resting on two supports of equal height.
- `wall` — low dynamic barrier.
- `monkeyAt` — target placement on a measured platform top.

## Final layouts

### 1-1 — Expanded Beginner

- Central stone gate at `(11, 0)`, three monkeys replaced by a distributed set.
- Small wooden outpost at `(18.2, 5.4)` with a monkey on its platform.
- Crate stack at `(5.4, -3.2)` with a monkey on top.
- Central crate on the gate platform with one monkey.
- Loose crates/stones near the lane for a first chain-reaction lesson.
- Targets: 3. Shots: 5. Open central firing line, short structures on both sides.

### 1-2 — Multi-Structure Challenge

- Central gate with two monkeys on its planks.
- Two short towers at `x = 4.5` and `x = 8.2`, `z = -5.6`, joined by a bridge;
  a monkey stands on the bridge.
- Independent right tower at `(17, 5.6)` with a monkey on top.
- Targets: 4. Shots: 5. The bridge teaches that one impact can move multiple
  connected pieces.

### 1-3 — Advanced Structural Puzzle

- Taller central gate with two plank monkeys and one crate-top monkey.
- Stone-and-wood side towers at `(4.5, -5.8)` and `(17.5, 5.4)` with monkeys.
- Low stone barrier in front of the gate and a crate cluster as a chain route.
- Targets: 5. Shots: 6. Mixed materials and a protected central approach.

### 1-4 — Split Structures (new)

- Left bridge group: two 3-segment towers at `(4.5, -4.5)` and `(8.5, -4.5)`
  joined by a plank; monkeys on the outer tower and the bridge.
- Right stone gate at `(19, 0)` with two monkeys on its planks.
- Central raised crate outpost at `(13, 5.5)` with one monkey.
- Targets: 5. Shots: 6. Wide horizontal separation forces route choices.

### 1-5 — Large-Scale Challenge (new)

- West wood tower at `(4.5, -5.6)`, bridge to a second tower at `(7.8, -5.6)`,
  monkeys on the tower and bridge (2).
- Central stone keep at `(12, 0)` with a gate-crate monkey and a plank monkey,
  plus a protective wall.
- East wood outpost at `(18, 5.5)` with one elevated monkey.
- Rear stone gate at `(23.5, -6.5)` with one crate-top monkey.
- Targets: 6. Shots: 8. Largest span (`x ≈ 3.8..25.5`), four construction
  styles, several independent impact routes.

## Difficulty and scoring

| Level | Monkeys | Shots | Planned stars (1/2/3) | Intent |
|---|---|---|---|---|
| 1-1 | 3 | 5 | 3000 / 3250 / 3500 | Learn multi-structure chains |
| 1-2 | 4 | 5 | 4000 / 4125 / 4250 | Bridge and connected collapse |
| 1-3 | 5 | 6 | 5000 / 5250 / 5500 | Mixed materials, protected gate |
| 1-4 | 5 | 6 | 5000 / 5250 / 5500 | Split targets, route choice |
| 1-5 | 6 | 8 | 6000 / 6250 / 6500 | Large cascades, multiple structures |

One star always equals a victory (`monkeys × 1000`); later stars reward unused
ammunition. The thresholds were re-checked after real-projectile playtests and
kept unchanged: every level earned three stars at its verified score (1-1
3,500; 1-2 4,500; 1-3 5,750; 1-4 5,500; 1-5 6,500).

## Implemented result (2026-12-03)

All layouts were built with the reusable builders above and validated in the
running game. Final tuning from playtesting:

- 1-1 outpost at `z = 5.4`, playable `maxZ = 7.0` — clears the gate crossbeam.
- 1-2 right tower at `z = 5.6`, playable `maxZ = 7.2` — same reason.
- 1-5 east tower at `z = 5.5`; shot limit raised 7 → 8 so a surviving gate
  monkey always leaves a fair retry. Final run: 6 of 8 shots.
- 1-4 right gate at `x = 19`; split groups stay as planned.
- All other coordinates and star thresholds are as planned.

Verification evidence, screenshots, camera/performance data, and limitations are
recorded in `docs/M5_RESUME_REPORT.md`.

## Camera framing

- Side, Isometric, and Orbit use the level's world bounds to shift their look-at
  centre and pull the side camera back when depth/spread would crop a structure.
- POV stays first-person and unchanged; it aims at the main firing lane rather
  than trying to show every distant structure at once.
- Side framing uses the nearest structure depth when solving the required camera
  distance, so lateral depth cannot crop a far target.
- Orbit keeps the existing rotation and zoom controls; only the target centre
  and initial distance adapt to the level.

## Physics stability

- Every structure rests on a fixed plinth or on exact platform-top contact.
- Dynamic pieces start with no overlap; bridges rest on equal-height supports.
- Wood and stone keep their M2 densities, friction, and restitution; gravity,
  timestep, and projectile settings are unchanged.
- Each level must remain stable for 10 seconds before impact and then be tested
  with real launches. No frozen dynamic structures are allowed.
- Monkey feet are placed at measured platform tops; every target stays visible
  and reachable, with no collider intersections.
