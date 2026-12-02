/**
 * Slingshot input and launch tuning. World units are metres; drag offsets are
 * measured from the rest anchor in the slingshot's firing frame (+X = forward).
 */
export const SLINGSHOT_TUNING = {
  /** Maximum pull distance from rest, in world units. */
  maxDraw: 2.4,
  /** Release below this pull distance cancels instead of firing. */
  minDraw: 0.45,
  /** Vertical travel limits for the pouch (down is negative Y). */
  maxVerticalDown: 0.95,
  maxVerticalUp: 0.7,
  /** Lateral travel limit; only reachable through the virtual (POV) mapping. */
  maxLateral: 0.5,
  /** Caps that keep every launch inside a cone aimed at the target lane. */
  maxPitchDeg: 55,
  maxYawDeg: 18,
  /** Launch speed range mapped from the normalised draw ratio. */
  minSpeed: 10,
  maxSpeed: 40,
  powerExponent: 1,
  /** Extra pick radius added to the projectile so grabbing is forgiving. */
  hitPadding: 0.45,
  /** Seconds the pouch stays empty before the next coconut loads. */
  reloadDelay: 0.35,
  /** Minimum |ray.direction.z| for the side/isometric plane mapping to be stable. */
  planeStability: 0.28,
  /** Virtual mapping (POV / degenerate orbit): pixels for a full draw and for full lateral. */
  povDrawPixels: 230,
  povLateralPixels: 170,
  /** Fixed launch pitch used by the virtual mapping (pull down => shoot up). */
  povPitchTan: Math.tan((10 * Math.PI) / 180),
  /** Ignore screen jitter below this many pixels before a drag counts. */
  pressJitterPixels: 4,
} as const;

export type SlingshotTuning = typeof SLINGSHOT_TUNING;
