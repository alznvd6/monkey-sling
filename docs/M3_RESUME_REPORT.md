# M3 Resume Report — Interactive Slingshot, Aiming, Prediction, Launch

**Status: COMPLETE and verified.**
Branch: `m3-slingshot-mechanics` (from clean M2 checkpoint `25f5bf8`).
No M4 work was started. M1/M2 behavior preserved (verified).

## What M3 delivers

The loaded coconut can be grabbed with pointer (mouse/touch/pen), pulled to draw the sling,
aimed, previewed, and released to launch a real Rapier projectile that destroys the fort. Up
to five shots reload automatically; when empty the state is `out-of-ammo`.

- Pointer drag with a forgiving ray-sphere pick on the loaded coconut.
- Camera-aware draw mapping for all four views (Side is the reference).
- Elastic bands stretch live from the fixed fork tips to the moving pouch.
- Dotted trajectory preview driven by the exact launch vector.
- Centralised tuning, explicit state machine, ammunition, reload.
- Real physics launch (CCD ball) through `PhysicsSync`; destruction unchanged from M2.
- Robustness: `pointercancel`, blur/tab-hide, resize, camera switch mid-aim, orbit lock.

## New / changed files

| File | Change |
|---|---|
| `src/gameplay/LevelState.ts` | Implemented ammo + phase machine. |
| `src/gameplay/SlingshotConfig.ts` | New: all draw/launch constants. |
| `src/gameplay/TrajectoryPreview.ts` | Implemented dotted ballistic preview. |
| `src/gameplay/SlingshotController.ts` | Implemented pointer, constraints, launch, reload, cleanup. |
| `src/entities/createSlingshot.ts` | Exposes anchors; dynamic bands via `setPouch()`. |
| `src/world/createLevel.ts` | Exposes `slingshotModel`; uses `launchAnchor`. |
| `src/ui/HUD.ts` | Added draw/power meter (`setPower`). |
| `src/styles/main.css` | Added `.power-meter` styles. |
| `src/camera/CameraController.ts` | Added `lockInteraction`, `isTransitioning`; respect lock. |
| `src/app/GameApp.ts` | Wires preview, controller, state; loop update; dev reset/debug. |

## Measured anchors (slingshot-local; group at `(-13, GROUND_Y, 0)`, `GROUND_Y = 1.4`)

| Point | Local | World |
|---|---|---|
| Pouch cup rest | `(-1.18, 2.62, 0)` | `(-14.18, 4.02, 0)` |
| Launch anchor (projectile centre) | `(-1.14, 2.86, 0)` | `(-14.14, 4.26, 0)` |
| Fork tips | `(0, 3.154, ±1.095)` | `(-13, 4.554, ±1.095)` |

Firing axis is `+X`; the projectile clears both fork arms at rest and while drawn.

## Draw / launch tuning (`SLINGSHOT_TUNING`)

| Parameter | Value |
|---|---|
| `maxDraw` / `minDraw` | `2.4` / `0.45` |
| Vertical travel | `-0.95 … +0.7` |
| Lateral travel | `±0.5` |
| Firing cone caps | pitch `55°`, yaw `18°` |
| Speed | `10 … 40 m/s` linear in `drawRatio` |
| Reload delay | `0.35 s` |
| Pick padding | `+0.45` world units |
| Plane-stability threshold | `|ray.dir.z| ≥ 0.28` |

## Camera-aware mapping

| Camera | Mapping | Why |
|---|---|---|
| Side | Ray → lane plane `z = 0`, delta from grab | Direct, exact reference aiming |
| Isometric | Same plane raycast | Stable: view is not parallel to the plane |
| Orbit | Plane raycast while `|dir.z| ≥ 0.28`; else virtual | Orbit can face along X |
| POV | Virtual: vertical drag = draw (+ fixed ~10° pitch), horizontal = small yaw | Firing axis points into the screen |

During a draw the controller locks orbit input in the capture phase, so `OrbitControls` never
rotates the camera mid-aim; the lock is released on release/cancel.

## Launch and preview parity

`launchVelocity = normalize(rest − current) · speed(drawRatio)`. The identical vector is passed
to `TrajectoryPreview.update()` and to `new DynamicProjectile(...)`. The preview samples
`p(t) = p0 + v0 t + 0.5 g t²` until ground contact. Because both share one vector, the preview
cannot drift from the shot.

## State machine

`ready → aiming → launched → reloading → ready` (or `out-of-ammo` when spent). Only `ready`
with remaining ammo can `canAim`. Firing calls `consumeShot()`, increments HUD shots, hides the
loaded visual, relaxes the bands, and reloads after the delay.

## Edge cases handled

- Pointer cancel, window blur, tab hide: abort draw, return pouch to rest, spend no shot.
- Camera switch mid-aim: `cancelAim()` runs before the preset transition.
- Resize mid-aim: mapping uses the live camera and canvas rect each move.
- No duplicate launches: pointer id is tracked; release only fires from `aiming`.
- Stop/dispose: removes listeners, disposes launched bodies and preview, unlocks orbit.

## Verification (live, headless Chrome + CDP real input)

Harnesses: `tmp/m3-verify.mjs`, `tmp/m3-verify2.mjs` (`tmp/m3-*.out.txt` logs).

Side view (full draw, then release):
- Initial: `ready`, `0/5`, loaded visible, preview hidden, power hidden, band length `1.696`, 22 bodies.
- Mid-drag: `aiming`, `drawRatio 1.0`, power `scaleX(1)`, preview visible, bands stretched to
  `3.826`, projectile moved to `(-16.51, 3.88, 0)`.
- Release: `reloading`, shots `1/5`, launched `1`, bodies `23`, loaded hidden; then `ready` with
  the next coconut loaded.
- Flight result: 4 fort bodies moved, max displacement `5.68 m`, projectile settled on the
  ground at `(4.8, 1.8, 0)` — M2 destruction preserved.

Cancel and camera switch:
- Press without moving, release: `aiming → ready`, shots unchanged.
- Grab + drag, then switch view: `aiming → ready`, no shot on the subsequent release.

POV virtual mapping:
- `useVirtual = true`, vertical pull produced `drawRatio 0.839` and fired shot `2/5`.

Ammo exhaustion:
- Five shots → `out-of-ammo`, `5/5`, 5 launched projectiles, loaded visual hidden.

Isometric + orbit:
- Isometric full draw launched at `39.88 m/s` (`vx 39.36, vy 6.40, vz 0`), matching the drawn
  direction; preview used the same vector.
- Orbit: `controls.enabled` is `true` before the draw, `false` during it, `true` after release;
  the shot fired normally.

Blur and M2 regression:
- Blur while aiming (`0.837`) returned to `ready` with no shot.
- `R` reset: shots `0/5`, launched `0`, 22 bodies, loaded visible at rest; `T` still spawns a
  dev test shot (bodies `23`, `testShots 1`).
- No console errors or page exceptions in any run.

Build: `npm run build` passes (TypeScript + Vite; existing chunk-size advisory only).

Screenshots (`docs/screenshots/m3/`): `m3-01-ready`, `m3-02-side-aim`, `m3-03-inflight`,
`m3-04-impact`, `m3-05-after-impact`, `m3-06-iso-aim`, `m3-07-pov-aim`.

## Known limitations / deliberate choices

- **POV pitch is coupled to draw.** POV has no screen axis along the firing direction, so a
  vertical pull sets both draw and a fixed ~10° launch pitch. Side/isometric/orbit give full
  pitch control via the lane-plane mapping.
- **Elastic bands are straight cylinders** (radius `0.055`) stretched between tips and pouch.
  This keeps per-frame cost at zero allocations; the previous baked curved tubes could not
  animate.
- **Projectile mass is a gameplay value.** The coconut keeps the M2 mass (≈ `139.65 kg`) so a
  full draw reproduces the verified M2 impact. It is stylised, not literal coconut mass.
- **Preview points use the analytic ballistic model**; Rapier's semi-implicit integration can
  differ by a few centimetres over a long flight — imperceptible and not a gameplay concern.

## How to verify

1. `npm run dev` and open the app.
2. In Side view, press the loaded coconut, drag left/slightly down (bands stretch, orange dotted
   preview and the Draw meter appear), and release — the coconut flies and topples fort pieces.
3. Repeat up to five shots; the sixth grab is refused (`out-of-ammo`).
4. Try Isometric, Orbit, and POV; while drawing, orbit rotation is locked and resumes after.
5. `R` (dev) resets shots and fort; `T` (dev) still spawns a test projectile.
