export type CameraMode = 'side' | 'isometric' | 'orbit' | 'pov';

export interface CameraPreset {
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fov: number;
  /**
   * Widens the field of view on narrow viewports so the slingshot and the
   * target fort both stay inside the frame. `fov` is the framing reference at
   * 16:9. Orbit is included so a narrow window does not open with the fort
   * cropped; once the user has zoomed, a resize re-applies the adapted framing.
   */
  readonly adaptive?: boolean;
}

export const DEFAULT_CAMERA_MODE: CameraMode = 'side';

export const CAMERA_MODE_LABELS: Record<CameraMode, string> = {
  side: 'Side',
  isometric: 'Isometric',
  orbit: 'Orbit',
  pov: 'POV',
};

/**
 * Presentation-only camera framing. These values never feed back into
 * gameplay or physics state.
 */
export const CAMERA_PRESETS: Record<CameraMode, CameraPreset> = {
  side: {
    // Perpendicular to the play lane, framed on the midpoint between the
    // slingshot (x = -13) and the target fort (x = 11) with margins on both
    // sides: slingshot at about -0.88 NDC, fort at about 0.85 NDC.
    position: [0.5, 7.2, 34],
    target: [2.4, 4.7, 0],
    fov: 40,
    adaptive: true,
  },
  isometric: {
    // Roughly 48 degrees of azimuth and 33 degrees of elevation above the lane,
    // looking at the centre of the playable area.
    position: [27.6, 29.5, 29.6],
    target: [1, 3.8, 0],
    fov: 42,
    adaptive: true,
  },
  orbit: {
    position: [26, 16, 36],
    target: [1, 3.8, 0],
    fov: 45,
    adaptive: true,
  },
  pov: {
    // Standing eye position just behind the level slingshot (x = -13, z = 0)
    // and slightly to its right, looking down the play lane at the target
    // fort. The small lateral offset keeps the fork, bands, and loaded pouch
    // in the left foreground while the fort stays centred above the fork. The
    // offset is deliberately small so the fork remains inside portrait and
    // narrow-window frames; adaptive FOV adds the remaining horizontal margin.
    position: [-18.6, 5, 2],
    target: [11, 3.9, 0],
    fov: 60,
    adaptive: true,
  },
};

export const ORBIT_SETTINGS = {
  minDistance: 20,
  maxDistance: 85,
  minPolarAngle: 0.32,
  maxPolarAngle: 1.45,
  dampingFactor: 0.075,
  rotateSpeed: 0.7,
  zoomSpeed: 0.8,
} as const;
