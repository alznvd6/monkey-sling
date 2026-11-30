# M1 Resume Report

> Recovery and completion report for **M1 — 3D Foundation, World Positioning, Camera System & Visual Validation**.
> Updated 2026-11-30 after the orientation correction, the fork rotation, the POV composition
> refinement, and the final fork-opening widening.

## 1. Handoff state (what this session found)

**Project root:** `D:\Projects\monkey-sling`
**Tooling:** Node.js `v24.19.0`, npm `11.17.0`, Git `2.55.0.windows.3`, Chrome `158.0.8127.37` (headless, CDP on `9222`).

### Repository state at handoff

| Item | State |
|---|---|
| Git repository | Initialized. One commit: `92f78b5 chore: initialize Monkey Sling project repository` (baseline including M1 source and docs). |
| Working tree | 3 modified files, 1 untracked directory: `src/app/GameApp.ts`, `src/camera/cameraPresets.ts`, `src/world/createEnvironment.ts`, `docs/screenshots/m1/`. |
| Staged changes | None. |
| Build | Passing (`tsc && vite build`). |
| Dev server | Running on `http://localhost:5173/` with a debuggable headless Chrome page. |
| Scratch artifacts | `tmp/` contained the interrupted agent's CDP validation scripts and screenshots; `tmp/` is correctly ignored. |

The previous agent had committed the baseline, then made a final POV/orbit tuning pass
(POV offset reduced from `z = 3.4` to `z = 2`, adaptive POV/orbit framing, play-lane-safe
inland rocks, extra debug handles) and captured validation screenshots, but was cut off
before updating this report, `docs/MILESTONES.md`, or committing the tuning edits.

### Feature status at handoff

Status: **COMPLETE** = implemented and verified, **PARTIAL** = implemented but incomplete,
**MISSING** = not implemented, **BROKEN** = implemented but incorrect, **UNVERIFIED** = not yet exercised.

| Area | Status | Evidence found |
|---|---|---|
| Vite/TypeScript foundation | COMPLETE | Build passes; 21 modules transformed. |
| Renderer, tone mapping, shadows, resize | COMPLETE | Source + runtime canvas follows viewport changes. |
| Fixed-step game loop | COMPLETE | Single-loop guard holds; clamped delta; runtime loop runs. |
| Tropical island environment | COMPLETE | Sky, ocean, plateau, hills, palms, bushes, rocks, grass, flowers, clouds, distant islands. |
| Data-driven level and fort | COMPLETE | 26 level pieces from `LEVEL_1_1`; fort rests on the plateau. |
| Slingshot and loaded coconut | COMPLETE | Base sits on the sand clearing; bands, pouch, and coconut present. |
| Side camera | COMPLETE | Both slingshot and fort fully framed at all desktop sizes. |
| Isometric camera | PARTIAL | Valid composition, but elevation was 28.9°, below the requested 30–45° range. |
| Orbit camera | COMPLETE | OrbitControls active only in orbit; drag and wheel verified; pan disabled. |
| POV camera | COMPLETE (source) / UNVERIFIED (occlusion) | Framing looked correct; line-of-sight obstruction had not been measured. |
| Camera transitions | COMPLETE | 12-transition matrix passed; no scene/canvas/entity changes. |
| HUD and selector | COMPLETE | Title, level, shots, score, four buttons, active state. |
| Responsive framing | COMPLETE | 1920–1280 and 820×1000 capture; adaptive FOV at portrait. |
| M1 screenshots | UNVERIFIED | Images existed but were not regenerated after the last source edit. |
| Automated tests | MISSING by design | No test script; validation is scripted CDP. |
| Physics / gameplay | MISSING by design | `physics/`, `gameplay/`, and non-slingshot `entities/` are one-line placeholders. M2 not started. |

### Remaining work identified at handoff

1. Raise isometric elevation into the 30–45° range.
2. Resolve the contradictory orbit `adaptive` comment versus behavior.
3. Regenerate screenshots from the current build and inspect them.
4. Verify POV target occlusion with a real line-of-sight test.
5. Update this report and `docs/MILESTONES.md`.
6. Commit the tuning work and M1 screenshots.

## 2. Work completed in this session

1. **Recovered the working tree without discarding anything.** No reset, no deletion, no history rewrite. The three uncommitted edits were inspected and preserved.
2. **Rebuilt and re-ran full runtime validation** through the real UI buttons in headless Chrome at 1920×1080, 1600×900, 1366×768, 1280×720, and 820×1000.
3. **Raised the isometric camera** from elevation 28.9° to **32.9°** (`position.y` 25.8 → 29.5) and re-verified framing at every viewport. Both slingshot and fort remain fully inside the frame.
4. **Fixed the orbit `adaptive` documentation** so it matches the implemented behavior: orbit uses adaptive FOV so a portrait window does not crop the fort; a resize re-applies the adapted framing.
5. **Verified POV line of sight with raycasts**: 35 sample points across the fort's camera-facing face and top; **0 blocked** by slingshot geometry. The fork is fully in frame and the fort is unobstructed.
6. **Verified transition continuity** side → POV: 0.0009-unit first step, eased mid-transition peak, settles in 53 steps (0.88 s) exactly on the preset. No jumps.
7. **Verified resize while POV is active**: FOV adapts 60° → 74° at 820×1000, fork stays in frame.
8. **Regenerated all M1 screenshots** from the current build into `docs/screenshots/m1/`.
9. **Completed cleanup checks**: `game.stop()` removes canvas, HUD, selector, and entities, stops the loop; reload starts cleanly.
10. **Re-ran the production build** — passing.
11. **Rotated only the upper fork assembly −90° about a new pivot at the lashing** (`(0, 1.55, 0)`). The arms and tip caps now live in a dedicated `slingshot-fork` group, so the tips moved from local `(±0.8, 3.32, 0)` to `(0, 3.32, ±0.8)`. Base, handle, grips, lashing, pouch, pebbles, and the slingshot/target world transforms are untouched.
12. **Rebuilt both elastic bands** from the yawed tips to the unchanged pouch, mirrored in Z and entirely behind the fork plane.
13. **Reframed and re-verified the POV** on the lane centreline at `(-19, 6.1, 0)` → `(11, 5, 0)`, FOV 60°: 0/484 fort silhouette samples blocked at 16:9 and at 820×1000 portrait (FOV 74°); mode matrix and screenshots refreshed.
14. **Widened the fork opening by 20.05°** (±10° per arm about the lashing pivot, 36.67° → **56.72°** included), rebuilt the bands to the new tips, and verified projectile clearance geometrically and in the rendered front / top-down / side / POV views. Details in section 6.

## 3. Final feature status

| Area | Status | Notes |
|---|---|---|
| Renderer / loop / resize | COMPLETE | No console errors or exceptions in any run. |
| Environment | COMPLETE | Procedural, stylized, no visual regressions observed. |
| World positioning | COMPLETE | Slingshot and fort in the same lane; decorative instances stay out of the corridor. |
| Side camera | COMPLETE | Perspective 40° at 16:9 (orthographic was preferred, not required — see limitations). |
| Isometric camera | COMPLETE | 32.9° elevation, 48° azimuth, whole level framed. |
| Orbit camera | COMPLETE | Rotate + zoom verified; pan disabled; polar limits keep the camera above ground. |
| POV camera | COMPLETE | Eye 6 units behind the slingshot, on the lane centreline; fork tips at z ±1.1 straddle the launch axis, fort unobstructed (0/484 silhouette samples). |
| Transitions | COMPLETE | All 12 ordered pairs; smooth, state-preserving. |
| HUD / selector | COMPLETE | Values and active state correct; no obstruction of key gameplay objects. |
| Responsive layout | COMPLETE | Desktop sizes plus 820×1000 portrait. |
| Tests | MISSING | No test runner configured; CDP validation is ad hoc. |
| M2 | NOT STARTED | Placeholder modules untouched. |

## 4. Actual world layout

Coordinates are world-space metres. The grassy plateau top is `GROUND_Y = 1.4`; the
ocean surface is far below and the gameplay lane is `z = 0`.

| Object | Position / bounds |
|---|---|
| Slingshot group | `(-13, 1.4, 0)`, rotation Y `0`; bounds x −15.21…−10.74, y 1.16…4.89, z −1.70…2.34 |
| Fork tips (left / right) | Local `(0, 3.153, −1.095)` / `(0, 3.153, +1.095)`; world `(−13, 4.553, −1.095)` / `(−13, 4.553, +1.095)`; arms and caps in the YZ plane, separation 2.19 along +Z, each arm 28.34° from vertical (56.72° included) |
| Projectile (coconut, r = 0.42) | `(-14.14, 4.26, 0)`; bounds x −14.56…−13.72, y 3.84…4.68, z −0.42…0.42 |
| Target fort (26 pieces incl. banner) | Group pivot `(11, 1.4, 0)`, rotation Y `-90°`; bounds x 7.10…14.87, y 1.4…8.71, z −5.33…8.13 |
| Slingshot → fort gap | 17.84 units of clear lane between bounding boxes |
| Level centre | `(0, 1.4, 0)` XZ origin on the plateau |
| Play direction | Positive X; slingshot left, fort right, both on `z = 0`; the fort's gate faces `-X` toward the slingshot |

The slingshot base is embedded ~0.24 units into the sand clearing, matching the raised
clearing pad, so it reads as seated on the ground with no visible gap. Only the fork
assembly is yawed; the lane-facing base, handle, and pouch keep their original transforms.
The two arms were then swung a further ±10° outward about the same lashing pivot, so the
fork opening now spans 2.19 units between the tips.

## 5. Camera configuration

| Camera | Position | Look-at | Projection | FOV / frustum |
|---|---|---|---|---|
| Side | `(0.5, 7.2, 34)` | `(2.4, 4.7, 0)` | Perspective | 40°, adaptive to ≤74° below 16:9 |
| Isometric | `(27.6, 29.5, 29.6)` | `(1, 3.8, 0)` | Perspective | 42°, adaptive; 32.9° elevation, ~48° azimuth |
| Orbit | `(26, 16, 36)` | `(1, 3.8, 0)` | Perspective + OrbitControls | 45°, adaptive; distance 20–85, polar 0.32–1.45 rad, damping 0.075, pan off |
| POV | `(-19, 6.1, 0)` | `(11, 5, 0)` | Perspective | 60° (authored), adaptive to ≤74°; eye 6 behind the slingshot, on the lane centreline, 4.7 above the plateau |

All modes share one `PerspectiveCamera` (near 0.1, far 700). Transitions interpolate
position, look-at target, and FOV over 0.9 s with cubic easing. OrbitControls is enabled
only after the transition into orbit completes and is disabled before leaving it.

## 6. Verification results

### Build

- `npm run build` — **PASS** (TypeScript + Vite, 21 modules, ~331 ms, one chunk-size advisory warning for the Three.js/Rapier bundle).

### Runtime (headless Chrome via CDP, current build)

- 20/20 viewport × mode frames: one active button, correct mode, correct FOV.
- Side, isometric, and orbit: slingshot **and** fort fully inside NDC bounds at every tested viewport.
- POV: fork and fort inside the frame; slingshot base intentionally extends below the frame as foreground.
- Fork ↔ fort NDC overlap: **0** in every frame.
- POV occlusion raycasts: **0 / 484** fort silhouette samples blocked by slingshot or projectile geometry (fork-rotation preset).
- 12/12 camera transitions settle exactly on the preset; active button, controls state, canvas, scene graph, and level entities unchanged.
- Orbit: drag moved the camera 33.8 units; wheel zoom changed distance 45.5 → 41.2.
- Resize while POV is active: FOV 60° → 74°, framing adapts without a mode reset.
- Loop: starting twice does not create a second animation loop.
- Cleanup: `game.stop()` leaves 0 canvases/HUD/selector nodes; page reload restarts cleanly with one canvas.
- Console: **0 exceptions, 0 console errors**.

### Fork rotation and final POV composition (2026-11-30)

> The tip positions, tip NDC values, and the “0.085 NDC” gap quoted in this subsection
> are the post-rotation values from Task C. The widening in the next subsection moves
> the tips outward to `(0, 3.153, ∓1.095)` and supersedes those figures; the camera and
> the zero-occlusion result are unchanged.

The original fork's arms and tips lay in the XY plane, so the 1.6-unit tip separation
ran along the firing axis (`+X`). No rear camera could put the fort between the tips;
the earlier composition was displaced to the `+Z` side (2.0–2.6 units) solely to keep
the arms off the fort. The fork was therefore corrected as a model problem, not a
camera problem.

**Geometry change.** A dedicated `slingshot-fork` group was added, pivoted at the
lashing `(0, 1.55, 0)` and rotated `−90°` about Y (`rotation.y = −π/2`). Only the two
arm cylinders and the two tip caps were re-parented into it; base, handle, grip rings,
lashing, pouch, pebbles, slingshot/target transforms, and the launch axis are untouched.

| Fork tips | Before (slingshot-local) | After (slingshot-local) | After (world) |
|---|---|---|---|
| Left arm | `(−0.8, 3.32, 0)` | `(0, 3.32, −0.8)` | `(−13, 4.72, −0.8)` |
| Right arm | `(+0.8, 3.32, 0)` | `(0, 3.32, +0.8)` | `(−13, 4.72, +0.8)` |

- Separation `(0, 0, 1.6)` → normalized `(0, 0, 1)`; launch axis `(1, 0, 0)`;
  `dot(forkSeparation, launchDirection) = 0`, read back from world matrices in the
  running app. The arms now lie in the YZ plane.
- The pouch stays at `(−1.18, 2.62, 0)` with offset `(−1.14, 2.86, 0)` → projectile
  `(−14.14, 4.26, 0)`, so it still travels `+X` between the arms.
- Both band tubes were rebuilt from the yawed tips to the unchanged pouch: mirrored
  control points in Z, entirely behind the fork plane, no crossing.

**POV reframe.** With the tips straddling the lane, the POV moved onto the lane
centreline: eye `(−19, 6.1, 0)`, look-at `(11, 5, 0)`, FOV 60° — 6 units behind the
slingshot, 4.7 above the plateau, yaw 0° (pitch −2.1°).

- Fort NDC bounds `x [−0.200, 0.305]`, `y [−0.247, 0.238]`, centre `(0.053, −0.005)`;
  fully inside the frame.
- Fork tips NDC `(±0.129, −0.332)`: both inside, symmetric about the fort centre,
  separated 0.258 NDC. The fort's bottom edge is 0.085 NDC above the tips, so no arm,
  cap, or band overlaps the fort.
- Loaded coconut NDC `(0, −0.584)`, radius 0.083: centred below the opening, below the
  fort's bottom edge.
- Occlusion: **0 / 484** fort silhouette samples blocked by fork, bands, handle, or
  coconut at 1920×1080; **0 / 484** at 820×1000, where FOV adapts to 74°
  (fort NDC `x [−0.332, 0.506]`, `y [−0.189, 0.182]`, tips `(±0.214, −0.254)`).
- The fort presents a 13.5-unit-wide facade (z −5.33…8.13) against the 1.6-unit fork
  span, so the arms bracket the central gate and lower corners while the outermost
  props extend beyond them; no fort pixel is occluded. Bracketing the whole facade
  would need the eye within ~3.5 units of the fork, which would let the slingshot
  dominate the frame.
- Side effect: the fork now faces the target, so the fixed side camera (looking along
  `−Z`) sees it edge-on — the near arm hides the far one. That is the correct side
  profile of a slingshot aiming down the lane; isometric and orbit read normally.
- Mode matrix re-verified through the real UI: Side `(0.5, 7.2, 34)` 40°, Isometric
  `(27.6, 29.5, 29.6)` 42°, Orbit `(26, 16, 36)` 45°, POV `(−19, 6.1, 0)` 60°;
  slingshot `(−13, 1.4, 0)` yaw 0°, target `(11, 1.4, 0)` yaw −90°, scales 1;
  0 console errors or exceptions.
- Screenshots refreshed: `pov-view.png`, `responsive-pov.png`, plus `side-view.png`,
  `isometric-view.png`, `orbit-view.png`, `full-hud.png`, `responsive-view.png`.
- Before/after comparison saved in `docs/screenshots/m1/fork-rotation/`:
  `before-pov.png` (HEAD, preset `(-18.6, 5, 2)` → `(11, 3.9, 0)` 60°: fork faces the
  camera but the whole assembly sits to the left of the fort) and `after-pov.png`
  (centred fork, gate inside the tip span, coconut below). Geometry closeups:
  `top-down.png`, `front-closeup.png`, `side-closeup.png`, `iso-closeup.png`.

### Fork opening widened — final M1 slingshot geometry (2026-11-30)

Each upper arm was swung **10° further outward about the same lashing pivot**, a
symmetric change about the fork's central plane. Final included angle **56.72°**
(each arm 28.34° from vertical), up from 36.67° (+20.05° total). The junction at the
handle is untouched; the pouch, projectile, and launch axis are unchanged. This is the
final M1 slingshot geometry.

| Item | Before (Task C) | After (final) |
|---|---|---|
| Included angle between arms | 36.67° | **56.72°** |
| Arm tilt from vertical | 18.34° (`ARM_TILT` 0.32 rad) | 28.34° (`ARM_TILT` 0.32 rad + `ARM_SPREAD` 10°) |
| Tips, slingshot-local | `(0, 3.32, ∓0.8)` | `(0, 3.153, ∓1.095)` |
| Tips, world | `(−13, 4.72, ∓0.8)` | `(−13, 4.553, ∓1.095)` |
| Tip separation (normalized) | 1.6 `(0,0,1)` | 2.19 `(0,0,1)` |
| Min clearance, inner arm surface → launch line | ~0.035 | **0.243** per side |
| Opening between inner arm surfaces at the fork plane | — | **1.326** |
| Projectile diameter | 0.84 | 0.84 |
| Total margin (opening − diameter) | ~0 | **+0.486** |
| Tip-cap clearance to the path | — | 0.544 |

- **Clearance method.** Distances are measured from the world +X launch line through
  the projectile centre `(−14.14, 4.26, 0)` to the finite arm cylinder segments using
  actual world matrices, minus the interpolated arm radius (0.2 → 0.14) and the
  projectile radius (0.42). Arithmetic: 1.326 opening − 0.84 diameter = **0.486 total
  margin (58% of the diameter)**. The exact 20° change was sufficient; no additional
  correction was needed.
- **Symmetry/axis checks.** `normalize(tipRight − tipLeft) = (0, 0, 1)`;
  `dot(separation, launch) = 0`; the coconut centre `(−14.14, 4.26, 0)` lies on the
  fork's mid-plane. The arms remain balanced mirrors of each other.
- **Bands.** Rebuilt as mirrored 4-point CatmullRom tubes
  (tip → `(−0.1, 3.0, ±0.86)` → `(−0.62, 2.78, ±0.48)` → pouch). They still terminate
  at the pouch under the loaded coconut, and no band geometry lies in the forward
  opening (x ≥ 0). The band centreline's nearest approach to the launch line is 0.182
  (tube surface 0.127) at the pouch attachment, which sits inside the coconut's
  envelope by design — identical to the pre-widening layout; the path line itself is
  never intersected.
- **Rendered validation** (headless Chrome, current build): front view shows a clear,
  evenly spaced Y with the coconut nestled between the arms; top-down shows the tips
  straddling the lane at z ±1.095 with mirrored, non-crossing bands; the side view is
  the natural edge-on profile. POV is unchanged at `(−19, 6.1, 0)` → `(11, 5, 0)`,
  FOV 60° (≤74° adaptive): fort NDC x `[−0.200, 0.305]`, y `[−0.247, 0.238]`, fully
  visible; new tips NDC `(±0.176, −0.379)` with the fort's bottom edge 0.132 NDC above
  them; coconut NDC `(0, −0.584)`, r 0.083, hanging below the opening. Occlusion
  **0/484** at 1920×1080 and **0/484** at 820×1000 (FOV 74°, tips `(±0.293, −0.290)`,
  fort bottom 0.101 above). All four modes unclipped; 0 console errors/exceptions.
- **Screenshots.** New `docs/screenshots/m1/fork-spread/{front,top-down,side}.png`;
  standard set refreshed. Only the POV preset comment's tip span (`±0.8` → `±1.1`)
  changed in `cameraPresets.ts` — no camera parameters moved.

### Responsive checkpoints

1920×1080, 1600×900, 1366×768, 1280×720, and 820×1000 captured; no key object cropped.
Screenshots: `docs/screenshots/m1/` (`side-view`, `isometric-view`, `orbit-view`,
`pov-view`, `full-hud`, `responsive-view`, `responsive-pov`).

## 7. Git state at end of session

- Branch: `master`; no remotes configured. Last commit `5c7d343` (orientation reposition).
- Working tree modified and uncommitted: `src/entities/createSlingshot.ts`,
  `src/camera/cameraPresets.ts`, this report, and the refreshed M1 screenshots;
  untracked `docs/screenshots/m1/fork-rotation/` and `docs/screenshots/m1/fork-spread/`.
  Scratch CDP scripts stay in the ignored `tmp/`.
- `.gitignore` covers `node_modules`, `dist`, logs, `.env*`, coverage, `tmp/`, and OS/editor files.
- `package-lock.json` and the M1 source/docs/screenshots are tracked.
- No secrets or generated build output are staged.

## 8. Limitations and follow-ups

- **Side view is perspective, not orthographic.** Orthographic was “preferred”, not required. Keeping one perspective camera preserves a single smooth transition path and the current composition; an ortho side camera would need a dedicated projection-switch transition.
- **Side view shows the fork edge-on.** Because the corrected fork faces `+X`, the fixed side camera (looking along `−Z`) sees the near arm hide the far one. This is the physical side profile; isometric, orbit, and POV show the Y.
- **Fork span vs fort width.** The 2.19-unit tip span brackets the fort's central gate and lower corners; the fort's 13.5-unit facade extends beyond the arms. The entire fort remains unoccluded.
- **Adaptive FOV clamps at 74°.** At portrait aspect (820×1000) every mode reaches the cap; objects stay framed but perspective distortion increases. This only affects unusually narrow windows.
- **No automated test suite.** Validation is a CDP script in the ignored `tmp/` directory, not checked in.
- **Static shadow map.** Shadows render once for the static M1 world; M2 must re-enable shadow updates when dynamic bodies move.
- Unused Vite template assets remain under `src/assets/` and are not imported.