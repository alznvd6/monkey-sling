# M1 Resume Report

> Recovery and completion report for **M1 — 3D Foundation, World Positioning, Camera System & Visual Validation**.
> This document is updated after each implementation group so a future session can resume without repeating work.

## 1. Initial repository state (audit before changes)

**Audit date:** 2026-11-29
**Project root:** `D:\Projects\monkey-sling`

### Tooling and repository

| Item | Result |
|---|---|
| Node.js | `v24.19.0` |
| npm | `11.17.0` |
| Git CLI | `2.55.0.windows.3` (available) |
| Git repository | **Missing** at audit time (`git rev-parse --show-toplevel` failed) |
| Git identity | Configured locally and globally as `Ali Reza Navid <alireza.navid.cs@gmail.com>` |
| Test script | None in `package.json` |
| Build script | `tsc && vite build` |
| Initial build | **PASS** (21 modules, no TypeScript errors; one Vite chunk-size warning) |

### Existing architecture

`main.ts` creates `GameApp`, which owns the renderer, scene, environment, level, camera controller, HUD, camera selector, and fixed-step game loop. Responsibilities are split across `core/`, `camera/`, `world/`, `entities/`, `ui/`, and placeholder modules for future `physics/` and `gameplay/` milestones.

The current M1 scene is procedural only:

- `world/createEnvironment.ts` builds the sky shader, ocean, island plateau, hills, palms, bushes, rocks, grass, flowers, clouds, distant islands, and lighting.
- `world/createLevel.ts` builds the slingshot, coconut projectile, stone/wood fort, crates, banner, and clearings from the data-driven `LEVEL_1_1` config.
- `camera/CameraController.ts` owns one perspective camera, preset transitions, and OrbitControls.
- `camera/cameraPresets.ts` defines side, isometric, orbit, and POV presets.
- `ui/HUD.ts` and `ui/CameraSelector.ts` build the overlay without a framework.

### Feature status at audit

Status definitions: **COMPLETE** = implemented and verified, **PARTIAL** = implemented but incomplete, **MISSING** = not implemented, **BROKEN** = implemented but not working correctly, **UNVERIFIED** = cannot currently be verified.

| Area | Status | Notes |
|---|---|---|
| Vite/TypeScript foundation | COMPLETE | `npm run build` passes. |
| Renderer, resize, tone mapping, shadows | COMPLETE | Source verified; runtime to be re-checked. |
| Fixed-step game loop | COMPLETE | Single loop guard and clamped frame delta. |
| Tropical island environment | COMPLETE | Prior headless screenshots in `tmp/views/` show sky, ocean, island, palms, rocks, vegetation. |
| Data-driven level and fort | COMPLETE | 26 level pieces, slingshot and projectile placed from config. |
| Slingshot model and loaded coconut | COMPLETE | Base touches ground; pouch and bands present. |
| Side camera | COMPLETE | Prior screenshots show both slingshot and fort inside frame. |
| Isometric camera | PARTIAL | Valid preset, but composition is wide/top-down and the slingshot is small. |
| Orbit camera | COMPLETE | OrbitControls wired; needs runtime interaction check. |
| POV camera | PARTIAL / BROKEN at narrow widths | Wide composition works; at 820x1000 the slingshot is cropped off the left edge. |
| Camera transitions | COMPLETE | Single transition path with eased interpolation; needs full matrix runtime check. |
| HUD | COMPLETE | Title, level, shots `0 / 5`, score `0` present. |
| Camera selector | COMPLETE | Four buttons with active state; active state only syncs from button clicks. |
| Responsive framing | PARTIAL | 1280–1920 desktop works; 820x1000 POV crops the slingshot; 390x844 portrait crops side/isometric objects. |
| M1 screenshots in `docs/` | MISSING | Useful validation images exist only under ignored `tmp/`. |
| Git version control | MISSING | No `.git` directory at audit time. |
| Automated tests | MISSING | No test script or test files. |
| Physics / gameplay modules | MISSING by design | `physics/` and `gameplay/` contain interface comments only; these belong to M2+. |

### Broken or inconsistent items found

1. **POV framing at narrow aspect** — the POV camera is offset 3.4 units on Z from the slingshot; at 820x1000 the slingshot's NDC X range is roughly `-2.6 … -0.03`, so most of the fork is outside the viewport.
2. **Orbit preset is marked `adaptive: true`** even though `cameraPresets.ts` documents that orbit and POV keep their authored FOV. At narrow aspect the orbit FOV widens to 74°, changing the authored composition.
3. **POV active-state mismatch in prior captures** — the old validation scripts changed `CameraController` directly without updating `CameraSelector`, so screenshots show "Side" active while rendering another mode. This is a validation-script issue, not a user-click issue, but the final capture must exercise the real buttons.
4. **No Git repository** and `.gitignore` is missing several standard rules (`.env`, coverage, temporary agent files).
5. **No `docs/screenshots/m1/` directory** for the required evidence.
6. **Unused Vite template assets** remain in `src/assets/` (`hero.png`, `typescript.svg`, `vite.svg`) and are not imported by any source module.
7. **`tmp/` contains 5+ MB of agent scratch files and screenshots**; it must be ignored rather than committed.

### Files requiring modification

- `src/camera/cameraPresets.ts` — POV framing, orbit adaptive flag, possibly isometric framing.
- `src/camera/CameraController.ts` — only if aspect-aware POV framing needs a dedicated path.
- `src/world/createEnvironment.ts` — move the palm that visually collides with the fort in side view; verify decorative objects stay out of the play lane.
- `src/app/GameApp.ts` — expose UI/debug references needed for validation; no architectural rewrite.
- `src/ui/CameraSelector.ts` — only if a controller-driven active-state sync is added.
- `.gitignore` — add missing standard rules and `tmp/`.
- `docs/ARCHITECTURE.md`, `docs/MILESTONES.md`, `docs/M1_RESUME_REPORT.md`.
- New: `docs/screenshots/m1/*.png`.

### Recommended implementation order

1. Initialize Git and commit the audited baseline.
2. Fix POV composition at wide and narrow aspects.
3. Correct the orbit adaptive-FOV inconsistency.
4. Improve isometric framing if projection checks confirm a better composition.
5. Remove or relocate the palm that overlaps the fort in side view.
6. Rebuild and run headless browser validation across viewports and all four camera modes.
7. Capture final screenshots into `docs/screenshots/m1/`.
8. Update architecture, milestones, and this report; commit the verified M1 completion.

---

## 2. Work log

_This section is appended after each implementation group._

