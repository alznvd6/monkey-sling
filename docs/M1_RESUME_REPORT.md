# M1 Resume Report

> Recovery and completion report for **M1 — 3D Foundation, World Positioning, Camera System & Visual Validation**.
> Updated 2026-11-29 after a fresh recovery audit, browser validation, and final verification.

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

## 3. Final feature status

| Area | Status | Notes |
|---|---|---|
| Renderer / loop / resize | COMPLETE | No console errors or exceptions in any run. |
| Environment | COMPLETE | Procedural, stylized, no visual regressions observed. |
| World positioning | COMPLETE | Slingshot and fort in the same lane; decorative instances stay out of the corridor. |
| Side camera | COMPLETE | Perspective 40° at 16:9 (orthographic was preferred, not required — see limitations). |
| Isometric camera | COMPLETE | 32.9° elevation, 48° azimuth, whole level framed. |
| Orbit camera | COMPLETE | Rotate + zoom verified; pan disabled; polar limits keep the camera above ground. |
| POV camera | COMPLETE | Eye 5.6 units behind the slingshot; fork in frame; fort unobstructed. |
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
| Slingshot group | `(-13, 1.4, 0)`, rotation Y `-0.08`; bounds x −15.28…−10.80, y 1.16…4.89, z −1.83…2.37 |
| Projectile (coconut, r = 0.42) | `(-14.14, 4.26, -0.09)`; bounds x −14.56…−13.72, y 3.84…4.68, z −0.51…0.33 |
| Target fort (26 pieces incl. banner) | Bounds x 5.67…19.13, y 1.4…8.71, z −3.87…3.90; built around x = 11 |
| Slingshot → fort gap | 16.47 units of clear lane |
| Level centre | `(0, 1.4, 0)` XZ origin on the plateau |
| Play direction | Positive X; slingshot left, fort right, both on `z = 0` |

The slingshot base is embedded ~0.24 units into the sand clearing, matching the raised
clearing pad, so it reads as seated on the ground with no visible gap.

## 5. Camera configuration

| Camera | Position | Look-at | Projection | FOV / frustum |
|---|---|---|---|---|
| Side | `(0.5, 7.2, 34)` | `(2.4, 4.7, 0)` | Perspective | 40°, adaptive to ≤74° below 16:9 |
| Isometric | `(27.6, 29.5, 29.6)` | `(1, 3.8, 0)` | Perspective | 42°, adaptive; 32.9° elevation, ~48° azimuth |
| Orbit | `(26, 16, 36)` | `(1, 3.8, 0)` | Perspective + OrbitControls | 45°, adaptive; distance 20–85, polar 0.32–1.45 rad, damping 0.075, pan off |
| POV | `(-18.6, 5, 2)` | `(11, 3.9, 0)` | Perspective | 60° (authored), adaptive to ≤74°; eye 5.6 behind slingshot, 2 lateral |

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
- POV occlusion raycasts: **0 / 35** fort sample points blocked.
- 12/12 camera transitions settle exactly on the preset; active button, controls state, canvas, scene graph, and level entities unchanged.
- Orbit: drag moved the camera 33.8 units; wheel zoom changed distance 45.5 → 41.2.
- Resize while POV is active: FOV 60° → 74°, framing adapts without a mode reset.
- Loop: starting twice does not create a second animation loop.
- Cleanup: `game.stop()` leaves 0 canvases/HUD/selector nodes; page reload restarts cleanly with one canvas.
- Console: **0 exceptions, 0 console errors**.

### Responsive checkpoints

1920×1080, 1600×900, 1366×768, 1280×720, and 820×1000 captured; no key object cropped.
Screenshots: `docs/screenshots/m1/` (`side-view`, `isometric-view`, `orbit-view`,
`pov-view`, `full-hud`, `responsive-view`, `responsive-pov`).

## 7. Git state at end of session

- Branch: `master`; no remotes configured; history unchanged.
- `.gitignore` covers `node_modules`, `dist`, logs, `.env*`, coverage, `tmp/`, and OS/editor files.
- `package-lock.json` is tracked; source and docs are tracked; M1 screenshots are tracked after this commit.
- No secrets or generated build output are staged.

## 8. Limitations and follow-ups

- **Side view is perspective, not orthographic.** Orthographic was “preferred”, not required. Keeping one perspective camera preserves a single smooth transition path and the current composition; an ortho side camera would need a dedicated projection-switch transition.
- **Adaptive FOV clamps at 74°.** At portrait aspect (820×1000) every mode reaches the cap; objects stay framed but perspective distortion increases. This only affects unusually narrow windows.
- **No automated test suite.** Validation is a CDP script in the ignored `tmp/` directory, not checked in.
- **Static shadow map.** Shadows render once for the static M1 world; M2 must re-enable shadow updates when dynamic bodies move.
- Unused Vite template assets remain under `src/assets/` and are not imported.