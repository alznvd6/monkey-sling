import type { LevelConfig } from './createLevel';

/**
 * Data-driven level catalogue. Coordinates follow `LevelPiece.position` and
 * `MonkeyPlacement.position`: X/Z are authored level space and Y is relative to
 * the island plateau (`GROUND_Y`). The target group's yaw maps authored Z onto
 * world −X (toward the slingshot), so authored Z spreads targets across the
 * side-camera's horizontal axis.
 *
 * Monkey `position` is the platform top the monkey stands on; the entity lifts
 * its body so the capsule feet rest on that point.
 */
export const LEVEL_1_1: LevelConfig = {
  id: '1-1',
  name: 'Level 1-1',
  maxShots: 5,
  slingshot: {
    position: [-13, 0, 0],
    // Aim exactly down +X at the target pivot; the fork's firing axis is +X.
    rotationY: 0,
  },
  target: {
    // The fort is designed around x = 11 on the z = 0 lane. Its front step and
    // gate face local +Z, so a -90 degree yaw turns that front toward the
    // slingshot (-X) while the pivot itself stays put.
    pivot: [11, 0],
    rotationY: -Math.PI / 2,
  },
  projectileRadius: 0.42,
  pieces: [
    // Stone foundation and front step. Both are part of the fixed plinth.
    { kind: 'stone', position: [11, 0.3, 0], size: [8.4, 0.6, 5.6], physics: 'fixed', id: 'foundation' },
    { kind: 'stone', position: [11, 0.15, 3.3], size: [6.6, 0.3, 1.2], physics: 'fixed' },

    // Left stone pillar
    { kind: 'stone', position: [8.8, 1.2, 0], size: [1.5, 1.2, 1.7], rotation: [0, 0.02, 0] },
    { kind: 'stone', position: [8.8, 2.4, 0], size: [1.42, 1.2, 1.62], rotation: [0, -0.03, 0] },
    { kind: 'stone', position: [8.8, 3.6, 0], size: [1.36, 1.2, 1.55], rotation: [0, 0.02, 0] },

    // Right stone pillar
    { kind: 'stone', position: [13.2, 1.2, 0], size: [1.5, 1.2, 1.7], rotation: [0, -0.02, 0] },
    { kind: 'stone', position: [13.2, 2.4, 0], size: [1.42, 1.2, 1.62], rotation: [0, 0.03, 0] },
    { kind: 'stone', position: [13.2, 3.6, 0], size: [1.36, 1.2, 1.55], rotation: [0, -0.02, 0] },

    // Wooden crossbeam and the decorative braces mounted to it.
    { kind: 'wood', position: [11, 4.45, 0], size: [6.8, 0.5, 2.4], id: 'crossbeam' },
    { kind: 'wood', position: [8.8, 4.15, 0.62], size: [0.22, 1.1, 0.22], rotation: [0, 0, 0.55], physics: 'none', mount: 'crossbeam' },
    { kind: 'wood', position: [13.2, 4.15, 0.62], size: [0.22, 1.1, 0.22], rotation: [0, 0, -0.55], physics: 'none', mount: 'crossbeam' },

    // Upper platform planks
    { kind: 'wood', position: [11, 4.85, -1.1], size: [4.4, 0.3, 1.05], id: 'front-plank' },
    { kind: 'wood', position: [11, 4.85, 0], size: [4.4, 0.3, 1.05] },
    { kind: 'wood', position: [11, 4.85, 1.1], size: [4.4, 0.3, 1.05] },

    // Crates. The side stacks are nudged ~0.4 outward so their colliders
    // clear the plinth edge instead of starting interpenetrated.
    { kind: 'crate', position: [11, 5.7, 0], size: [1.4, 1.4, 1.4], rotation: [0, 0.12, 0] },
    { kind: 'crate', position: [5.85, 0.7, 1.9], size: [1.4, 1.4, 1.4], rotation: [0, 0.18, 0] },
    { kind: 'crate', position: [5.85, 2.1, 1.9], size: [1.4, 1.4, 1.4], rotation: [0, -0.12, 0] },
    { kind: 'crate', position: [16.1, 0.7, 1.7], size: [1.4, 1.4, 1.4], rotation: [0, -0.15, 0] },
    { kind: 'crate', position: [16.1, 0.7, -1.6], size: [1.4, 1.4, 1.4], rotation: [0, 0.22, 0] },
    { kind: 'crate', position: [16.1, 2.1, 1.7], size: [1.4, 1.4, 1.4], rotation: [0, 0.08, 0] },

    // Loose stone blocks, pushed clear of the plinth corners they overlapped.
    { kind: 'stone', position: [18.35, 0.55, 2.8], size: [1.9, 1.1, 1.7], rotation: [0, 0.3, 0] },
    { kind: 'stone', position: [18.2, 0.4, -2.5], size: [1.6, 0.8, 1.5], rotation: [0, -0.2, 0] },
    { kind: 'stone', position: [5.8, 0.45, -3], size: [1.4, 0.9, 1.3], rotation: [0, 0.4, 0] },
  ],
  monkeys: [
    // Front and back planks flank the loose crate, which owns the centre slot.
    { id: 'm1', position: [11, 5.0, 1.05] },
    { id: 'm2', position: [11, 5.0, -1.05] },
    // Perched on top of the loose centre crate.
    { id: 'm3', position: [11, 6.4, 0] },
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    // 3 monkeys, 5 shots: max 4250. One star = win, 2/3 reward unused shots.
    stars: { one: 3000, two: 3250, three: 3500 },
  },
};

export const LEVEL_1_2: LevelConfig = {
  id: '1-2',
  name: 'Level 1-2',
  maxShots: 5,
  slingshot: { position: [-13, 0, 0], rotationY: 0 },
  target: { pivot: [11, 0], rotationY: -Math.PI / 2 },
  projectileRadius: 0.42,
  pieces: [
    { kind: 'stone', position: [11, 0.3, 0], size: [8.4, 0.6, 5.6], physics: 'fixed', id: 'foundation' },
    { kind: 'stone', position: [11, 0.15, 3.3], size: [6.6, 0.3, 1.2], physics: 'fixed' },

    // Front and back stone pillars (authored X => world depth).
    { kind: 'stone', position: [9.0, 1.2, 0], size: [1.5, 1.2, 1.6] },
    { kind: 'stone', position: [9.0, 2.4, 0], size: [1.42, 1.2, 1.54] },
    { kind: 'stone', position: [9.0, 3.6, 0], size: [1.36, 1.2, 1.48] },
    { kind: 'stone', position: [13.0, 1.2, 0], size: [1.5, 1.2, 1.6] },
    { kind: 'stone', position: [13.0, 2.4, 0], size: [1.42, 1.2, 1.54] },
    { kind: 'stone', position: [13.0, 3.6, 0], size: [1.36, 1.2, 1.48] },

    // Crossbeam + upper platform.
    { kind: 'wood', position: [11, 4.45, 0], size: [6.0, 0.5, 2.2], id: 'crossbeam' },
    { kind: 'wood', position: [11, 4.85, -1.05], size: [4.0, 0.3, 1.0], id: 'front-plank' },
    { kind: 'wood', position: [11, 4.85, 0], size: [4.0, 0.3, 1.0] },
    { kind: 'wood', position: [11, 4.85, 1.05], size: [4.0, 0.3, 1.0] },

    // Loose crate on the middle plank as cover.
    { kind: 'crate', position: [11, 5.7, 0], size: [1.4, 1.4, 1.4], rotation: [0, 0.1, 0] },

    // Flanking pedestals (authored Z => world X) with their own platforms.
    { kind: 'stone', position: [11, 1.8, 2.1], size: [1.5, 2.4, 1.5] },
    { kind: 'wood', position: [11, 3.15, 2.1], size: [1.8, 0.3, 1.8], id: 'perch-left' },
    { kind: 'stone', position: [11, 1.8, -2.1], size: [1.5, 2.4, 1.5] },
    { kind: 'wood', position: [11, 3.15, -2.1], size: [1.8, 0.3, 1.8], id: 'perch-right' },
  ],
  monkeys: [
    { id: 'm1', position: [11, 5.0, 1.05] },
    { id: 'm2', position: [11, 5.0, -1.05] },
    // Lower, flanking perches.
    { id: 'm3', position: [11, 3.3, 2.1] },
    { id: 'm4', position: [11, 3.3, -2.1] },
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    // 4 monkeys, 5 shots: max 5250.
    stars: { one: 4000, two: 4250, three: 4500 },
  },
};

export const LEVEL_1_3: LevelConfig = {
  id: '1-3',
  name: 'Level 1-3',
  maxShots: 6,
  slingshot: { position: [-13, 0, 0], rotationY: 0 },
  target: { pivot: [11, 0], rotationY: -Math.PI / 2 },
  projectileRadius: 0.42,
  pieces: [
    { kind: 'stone', position: [11, 0.3, 0], size: [10.4, 0.6, 6.4], physics: 'fixed', id: 'foundation' },
    { kind: 'stone', position: [11, 0.15, 3.9], size: [7.0, 0.3, 1.2], physics: 'fixed' },

    // Central gate: two stone pillars + crossbeam + platform.
    { kind: 'stone', position: [9.0, 1.2, 0], size: [1.5, 1.2, 1.7] },
    { kind: 'stone', position: [9.0, 2.4, 0], size: [1.42, 1.2, 1.62] },
    { kind: 'stone', position: [9.0, 3.6, 0], size: [1.36, 1.2, 1.55] },
    { kind: 'stone', position: [13.0, 1.2, 0], size: [1.5, 1.2, 1.7] },
    { kind: 'stone', position: [13.0, 2.4, 0], size: [1.42, 1.2, 1.62] },
    { kind: 'stone', position: [13.0, 3.6, 0], size: [1.36, 1.2, 1.55] },
    { kind: 'wood', position: [11, 4.45, 0], size: [6.2, 0.5, 2.4], id: 'crossbeam' },
    { kind: 'wood', position: [11, 4.85, -1.2], size: [4.6, 0.3, 1.1], id: 'front-plank' },
    { kind: 'wood', position: [11, 4.85, 0], size: [4.6, 0.3, 1.1] },
    { kind: 'wood', position: [11, 4.85, 1.2], size: [4.6, 0.3, 1.1] },
    { kind: 'crate', position: [11, 5.7, 0], size: [1.4, 1.4, 1.4], rotation: [0, 0.08, 0] },

    // Flanking side towers (authored Z => world X), each with a monkey perch.
    { kind: 'stone', position: [11, 1.2, 2.5], size: [1.4, 1.2, 1.4] },
    { kind: 'stone', position: [11, 2.4, 2.5], size: [1.36, 1.2, 1.36] },
    { kind: 'wood', position: [11, 3.15, 2.5], size: [1.8, 0.3, 1.8], id: 'tower-left' },
    { kind: 'stone', position: [11, 1.2, -2.5], size: [1.4, 1.2, 1.4] },
    { kind: 'stone', position: [11, 2.4, -2.5], size: [1.36, 1.2, 1.36] },
    { kind: 'wood', position: [11, 3.15, -2.5], size: [1.8, 0.3, 1.8], id: 'tower-right' },
  ],
  monkeys: [
    { id: 'm1', position: [11, 5.0, 1.2] },
    { id: 'm2', position: [11, 5.0, -1.2] },
    { id: 'm3', position: [11, 6.4, 0] },
    { id: 'm4', position: [11, 3.3, 2.5] },
    { id: 'm5', position: [11, 3.3, -2.5] },
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    // 5 monkeys, 6 shots: max 6500.
    stars: { one: 5000, two: 5250, three: 5500 },
  },
};

export const LEVELS: readonly LevelConfig[] = [LEVEL_1_1, LEVEL_1_2, LEVEL_1_3];
