import type { LevelConfig } from './createLevel';
import {
  TARGET_PIVOT,
  TARGET_YAW,
  block,
  bridge,
  crate,
  crateStack,
  monkeyAt,
  plinth,
  stoneGate,
  wall,
  woodTower,
} from './levelParts';

/**
 * Five data-driven levels authored in world coordinates through `levelParts`.
 * The slingshot fires toward +X; the target group converts world X/Z into the
 * authored target-local coordinates used by `createLevel`.
 */

const SLINGSHOT = { position: [-13, 0, 0] as const, rotationY: 0 };
const TARGET = { pivot: TARGET_PIVOT, rotationY: TARGET_YAW };

// ---- Level 1-1: expanded beginner ----------------------------------------

const L1_GATE = stoneGate({ x: 11, z: 0, baseY: 0.6, banner: true });
const L1_OUTPOST = woodTower({ x: 18.2, z: 5.4, baseY: 0.6, segments: 2 });
const L1_LEFT = crateStack({ x: 5.4, z: -3.2, baseY: 0.6, count: 2 });
const L1_CENTRE_CRATE = crate(11, 0, L1_GATE.topY, 1.4);
const L1_LOOSE_CRATE = crate(7.2, 3.8, 0, 1.3, 0.15);

export const LEVEL_1_1: LevelConfig = {
  id: '1-1',
  name: 'Level 1-1',
  maxShots: 5,
  slingshot: SLINGSHOT,
  target: TARGET,
  playableArea: { minX: -15, maxX: 20.5, minZ: -5.2, maxZ: 7.0 },
  projectileRadius: 0.42,
  pieces: [
    // Main stone keep and central crate.
    plinth(11, 0, 5.6, 8.4),
    ...L1_GATE.pieces,
    L1_CENTRE_CRATE.piece,

    // Small wooden outpost on the right.
    plinth(18.2, 5.4, 3.0, 3.0),
    ...L1_OUTPOST.pieces,

    // Crate stack on the left.
    plinth(5.4, -3.2, 2.6, 2.6),
    ...L1_LEFT.pieces,

    // Loose props for a first chain-reaction lesson.
    L1_LOOSE_CRATE.piece,
    block('stone', 6.4, 0.45, 0.8, 1.2, 0.9, 1.2, { yaw: 0.25 }),
  ],
  monkeys: [
    monkeyAt('m1', 11, L1_CENTRE_CRATE.topY, 0),
    monkeyAt('m2', 18.2, L1_OUTPOST.topY, 5.4),
    monkeyAt('m3', 5.4, L1_LEFT.topY, -3.2),
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    stars: { one: 3000, two: 3250, three: 3500 },
  },
};

// ---- Level 1-2: connected structures -------------------------------------

const L2_GATE = stoneGate({ x: 11, z: 0, baseY: 0.6, banner: true });
const L2_TOWER_A = woodTower({ x: 4.5, z: -5.6, baseY: 0.6, segments: 2 });
const L2_TOWER_B = woodTower({ x: 8.2, z: -5.6, baseY: 0.6, segments: 2 });
const L2_BRIDGE = bridge(5.2, 7.5, -5.6, L2_TOWER_A.topY, 1.4);
const L2_RIGHT = woodTower({ x: 17, z: 5.6, baseY: 0.6, segments: 2 });
const L2_LOOSE_CRATE = crate(7.0, 5.2, 0, 1.3, -0.12);

export const LEVEL_1_2: LevelConfig = {
  id: '1-2',
  name: 'Level 1-2',
  maxShots: 5,
  slingshot: SLINGSHOT,
  target: TARGET,
  playableArea: { minX: -15, maxX: 19.5, minZ: -7.5, maxZ: 7.2 },
  projectileRadius: 0.42,
  pieces: [
    plinth(11, 0, 5.6, 8.4),
    ...L2_GATE.pieces,

    // Left tower pair with a plank bridge: one impact can move both towers.
    plinth(4.5, -5.6, 2.6, 2.6),
    plinth(8.2, -5.6, 2.6, 2.6),
    ...L2_TOWER_A.pieces,
    ...L2_TOWER_B.pieces,
    L2_BRIDGE.piece,

    // Independent right tower.
    plinth(17, 5.6, 3.0, 3.0),
    ...L2_RIGHT.pieces,

    // Obstacles and loose props.
    wall(14.4, 0, 0, 1.0, 1.4, 3.0),
    L2_LOOSE_CRATE.piece,
    block('stone', 15.2, 0.4, -3.5, 1.5, 0.8, 1.4, { yaw: -0.2 }),
  ],
  monkeys: [
    monkeyAt('m1', 9.9, L2_GATE.topY, 0),
    monkeyAt('m2', 12.1, L2_GATE.topY, 0),
    monkeyAt('m3', 6.35, L2_BRIDGE.topY, -5.6),
    monkeyAt('m4', 17, L2_RIGHT.topY, 5.6),
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    stars: { one: 4000, two: 4125, three: 4250 },
  },
};

// ---- Level 1-3: mixed materials and protected approach -------------------

const L3_GATE = stoneGate({ x: 11, z: 0, baseY: 0.6, banner: true });
const L3_CENTRE_CRATE = crate(11, 0, L3_GATE.topY, 1.4);
const L3_LEFT = woodTower({ x: 4.5, z: -5.8, baseY: 0.6, segments: 2 });
const L3_RIGHT = woodTower({ x: 17.5, z: 5.4, baseY: 0.6, segments: 2 });
const L3_CHAIN = crateStack({ x: 15.2, z: -5.6, baseY: 0.6, count: 2 });
const L3_LOOSE_CRATE = crate(7.0, 4.8, 0, 1.3, 0.18);

export const LEVEL_1_3: LevelConfig = {
  id: '1-3',
  name: 'Level 1-3',
  maxShots: 6,
  slingshot: SLINGSHOT,
  target: TARGET,
  playableArea: { minX: -15, maxX: 20.3, minZ: -7.8, maxZ: 7.2 },
  projectileRadius: 0.42,
  pieces: [
    plinth(11, 0, 5.6, 8.4),
    ...L3_GATE.pieces,
    L3_CENTRE_CRATE.piece,

    // Side towers at different depths.
    plinth(4.5, -5.8, 2.6, 2.6),
    ...L3_LEFT.pieces,
    plinth(17.5, 5.4, 3.0, 3.0),
    ...L3_RIGHT.pieces,

    // Protected approach and a destructible chain stack.
    wall(7.2, 0, 0, 1.2, 1.6, 3.4),
    plinth(15.2, -5.6, 2.4, 2.4),
    ...L3_CHAIN.pieces,
    L3_LOOSE_CRATE.piece,
  ],
  monkeys: [
    monkeyAt('m1', 9.7, L3_GATE.topY, 0),
    monkeyAt('m2', 12.3, L3_GATE.topY, 0),
    monkeyAt('m3', 11, L3_CENTRE_CRATE.topY, 0),
    monkeyAt('m4', 4.5, L3_LEFT.topY, -5.8),
    monkeyAt('m5', 17.5, L3_RIGHT.topY, 5.4),
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    stars: { one: 5000, two: 5250, three: 5500 },
  },
};

// ---- Level 1-4: split structures ----------------------------------------

const L4_TOWER_A = woodTower({ x: 4.5, z: -4.5, baseY: 0.6, segments: 3 });
const L4_TOWER_B = woodTower({ x: 8.5, z: -4.5, baseY: 0.6, segments: 3 });
const L4_BRIDGE = bridge(5.2, 7.8, -4.5, L4_TOWER_A.topY, 1.4);
const L4_GATE = stoneGate({ x: 19, z: 0, baseY: 0.6, banner: true });
const L4_OUTPOST = crateStack({ x: 13, z: 5.5, baseY: 0.6, count: 2 });
const L4_CHAIN = crateStack({ x: 14.5, z: -5.5, baseY: 0, count: 2 });

export const LEVEL_1_4: LevelConfig = {
  id: '1-4',
  name: 'Level 1-4',
  maxShots: 6,
  slingshot: SLINGSHOT,
  target: TARGET,
  playableArea: { minX: -15, maxX: 22.3, minZ: -6.5, maxZ: 7.0 },
  projectileRadius: 0.42,
  pieces: [
    // Left bridge group.
    plinth(4.5, -4.5, 2.6, 2.6),
    plinth(8.5, -4.5, 2.6, 2.6),
    ...L4_TOWER_A.pieces,
    ...L4_TOWER_B.pieces,
    L4_BRIDGE.piece,

    // Right stone gate.
    plinth(19, 0, 5.6, 8.4),
    ...L4_GATE.pieces,

    // Raised central crate outpost.
    plinth(13, 5.5, 2.6, 2.6),
    ...L4_OUTPOST.pieces,

    // Obstacles and loose props between the target groups.
    wall(15.3, 0, 0, 1.2, 1.5, 3.0),
    ...L4_CHAIN.pieces,
    block('stone', 11, 0.45, -5.3, 1.4, 0.9, 1.2, { yaw: 0.3 }),
  ],
  monkeys: [
    monkeyAt('m1', 4.5, L4_TOWER_A.topY, -4.5),
    monkeyAt('m2', 6.5, L4_BRIDGE.topY, -4.5),
    monkeyAt('m3', 17.9, L4_GATE.topY, 0),
    monkeyAt('m4', 20.1, L4_GATE.topY, 0),
    monkeyAt('m5', 13, L4_OUTPOST.topY, 5.5),
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    stars: { one: 5000, two: 5250, three: 5500 },
  },
};

// ---- Level 1-5: large-scale challenge ------------------------------------

const L5_TOWER_A = woodTower({ x: 4.5, z: -5.6, baseY: 0.6, segments: 3 });
const L5_TOWER_B = woodTower({ x: 7.8, z: -5.6, baseY: 0.6, segments: 3 });
const L5_BRIDGE = bridge(5.2, 7.1, -5.6, L5_TOWER_A.topY, 1.4);
const L5_GATE = stoneGate({ x: 12, z: 0, baseY: 0.6, banner: true });
const L5_CENTRE_CRATE = crate(12, 0, L5_GATE.topY, 1.4);
const L5_EAST = woodTower({ x: 18, z: 5.5, baseY: 0.6, segments: 3 });
const L5_REAR = stoneGate({
  x: 23.5,
  z: -6.5,
  baseY: 0.6,
  pillarSpan: 3.2,
  pillarDepth: 1.4,
  segments: 3,
});
const L5_REAR_CRATE = crate(23.5, -6.5, L5_REAR.topY, 1.4);
const L5_CHAIN = crateStack({ x: 15.5, z: -5.5, baseY: 0, count: 2 });
const L5_LOOSE_CRATE = crate(20.5, 4.8, 0, 1.3, -0.14);

export const LEVEL_1_5: LevelConfig = {
  id: '1-5',
  name: 'Level 1-5',
  maxShots: 8,
  slingshot: SLINGSHOT,
  target: TARGET,
  playableArea: { minX: -15, maxX: 26.5, minZ: -9.3, maxZ: 7.0 },
  projectileRadius: 0.42,
  pieces: [
    // West tower pair and bridge.
    plinth(4.5, -5.6, 2.6, 2.6),
    plinth(7.8, -5.6, 2.6, 2.6),
    ...L5_TOWER_A.pieces,
    ...L5_TOWER_B.pieces,
    L5_BRIDGE.piece,

    // Central stone keep.
    plinth(12, 0, 5.6, 8.4),
    ...L5_GATE.pieces,
    L5_CENTRE_CRATE.piece,

    // East wooden outpost.
    plinth(18, 5.5, 3.0, 3.0),
    ...L5_EAST.pieces,

    // Rear gate and crate-top target.
    plinth(23.5, -6.5, 5.0, 5.0),
    ...L5_REAR.pieces,
    L5_REAR_CRATE.piece,

    // Protective wall and chain props.
    wall(8.4, 0, 0, 1.2, 1.5, 3.4),
    ...L5_CHAIN.pieces,
    L5_LOOSE_CRATE.piece,
    block('stone', 7.0, 0.45, 4.5, 1.4, 0.9, 1.2, { yaw: -0.22 }),
  ],
  monkeys: [
    monkeyAt('m1', 4.5, L5_TOWER_A.topY, -5.6),
    monkeyAt('m2', 6.15, L5_BRIDGE.topY, -5.6),
    monkeyAt('m3', 12, L5_CENTRE_CRATE.topY, 0),
    monkeyAt('m4', 10.6, L5_GATE.topY, 0),
    monkeyAt('m5', 18, L5_EAST.topY, 5.5),
    monkeyAt('m6', 23.5, L5_REAR_CRATE.topY, -6.5),
  ],
  scoring: {
    pointsPerMonkey: 1000,
    unusedShotBonus: 250,
    stars: { one: 6000, two: 6250, three: 6500 },
  },
};

export const LEVELS: readonly LevelConfig[] = [
  LEVEL_1_1,
  LEVEL_1_2,
  LEVEL_1_3,
  LEVEL_1_4,
  LEVEL_1_5,
];
