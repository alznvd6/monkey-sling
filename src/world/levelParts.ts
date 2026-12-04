import type { LevelPiece, LevelPieceKind, MonkeyPlacement } from './createLevel';

/** Every level uses the same target pivot and facing yaw. */
export const TARGET_PIVOT = [11, 0] as const;
export const TARGET_YAW = -Math.PI / 2;

export interface StructureBuild {
  pieces: LevelPiece[];
  /** World-space top of the walkable surface produced by this structure. */
  topY: number;
}

interface PieceOptions {
  physics?: LevelPiece['physics'];
  id?: string;
  mount?: string;
  /** Yaw around world Y; converted to the target-local rotation. */
  yaw?: number;
}

/**
 * Converts a world-space centre into the authored level coordinate system.
 * Target yaw -90 degrees maps authored Z to world X and authored X to world Z.
 */
function authored(x: number, z: number): readonly [number, number] {
  return [TARGET_PIVOT[0] + z, TARGET_PIVOT[0] - x];
}

/**
 * Authors a cuboid by its world-space centre and world-axis dimensions.
 * `width` runs along X, `depth` along Z.
 */
export function block(
  kind: LevelPieceKind,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  options: PieceOptions = {},
): LevelPiece {
  const [authoredX, authoredZ] = authored(x, z);
  const piece: LevelPiece = {
    kind,
    position: [authoredX, y, authoredZ],
    size: [depth, height, width],
  };
  if (options.physics) {
    piece.physics = options.physics;
  }
  if (options.id) {
    piece.id = options.id;
  }
  if (options.mount) {
    piece.mount = options.mount;
  }
  if (options.yaw) {
    piece.rotation = [0, options.yaw + Math.PI / 2, 0];
  }
  return piece;
}

/** Places a monkey with its feet on a measured world-space platform top. */
export function monkeyAt(
  id: string,
  x: number,
  feetY: number,
  z: number,
  facing?: number,
): MonkeyPlacement {
  const [authoredX, authoredZ] = authored(x, z);
  return facing === undefined
    ? { id, position: [authoredX, feetY, authoredZ] }
    : { id, position: [authoredX, feetY, authoredZ], facing };
}

/** Fixed stone base whose top surface sits at `topY` above the plateau. */
export function plinth(
  x: number,
  z: number,
  width: number,
  depth: number,
  topY = 0.6,
  id?: string,
): LevelPiece {
  return block('stone', x, topY / 2, z, width, topY, depth, {
    physics: 'fixed',
    ...(id ? { id } : {}),
  });
}

function stonePillar(
  x: number,
  z: number,
  baseY: number,
  segments: number,
  segmentH: number,
  width: number,
  depth: number,
): LevelPiece[] {
  const pieces: LevelPiece[] = [];
  for (let index = 0; index < segments; index += 1) {
    pieces.push(
      block('stone', x, baseY + segmentH * (index + 0.5), z, width, segmentH, depth),
    );
  }
  return pieces;
}

export interface GateOptions {
  x: number;
  z: number;
  baseY?: number;
  /** Distance between pillar centres along world Z. */
  pillarSpan?: number;
  pillarWidth?: number;
  pillarDepth?: number;
  segments?: number;
  segmentH?: number;
  /** Assigns the shared banner mount id to one top plank. */
  banner?: boolean;
}

/**
 * Stone gate with two pillars, a wood crossbeam, and three walking planks.
 * The gate opening faces along the firing lane (+X).
 */
export function stoneGate(options: GateOptions): StructureBuild {
  const x = options.x;
  const z = options.z;
  const baseY = options.baseY ?? 0.6;
  const span = options.pillarSpan ?? 4.4;
  const pillarWidth = options.pillarWidth ?? 1.4;
  const pillarDepth = options.pillarDepth ?? 1.6;
  const segments = options.segments ?? 3;
  const segmentH = options.segmentH ?? 1.2;

  const pieces: LevelPiece[] = [
    ...stonePillar(x, z - span / 2, baseY, segments, segmentH, pillarWidth, pillarDepth),
    ...stonePillar(x, z + span / 2, baseY, segments, segmentH, pillarWidth, pillarDepth),
  ];

  const pillarTop = baseY + segments * segmentH;
  const beamHeight = 0.5;
  pieces.push(
    block(
      'wood',
      x,
      pillarTop + beamHeight / 2,
      z,
      2.4,
      beamHeight,
      span + pillarWidth + 1,
      { id: 'crossbeam' },
    ),
  );

  const topY = pillarTop + beamHeight + 0.3;
  for (const offset of [-1, 0, 1]) {
    pieces.push(
      block(
        'wood',
        x + offset * 1.1,
        topY - 0.15,
        z,
        1.05,
        0.3,
        4.4,
        options.banner && offset === 1 ? { id: 'front-plank' } : {},
      ),
    );
  }

  return { pieces, topY };
}

export interface TowerOptions {
  x: number;
  z: number;
  baseY?: number;
  segments?: number;
  segmentH?: number;
  size?: number;
  platformSize?: number;
}

/** Solid stacked wood tower with a walkable platform on top. */
export function woodTower(options: TowerOptions): StructureBuild {
  const baseY = options.baseY ?? 0.6;
  const segments = options.segments ?? 2;
  const segmentH = options.segmentH ?? 1.2;
  const size = options.size ?? 1.4;
  const platformSize = options.platformSize ?? 2.4;
  const pieces: LevelPiece[] = [];

  for (let index = 0; index < segments; index += 1) {
    pieces.push(
      block('wood', options.x, baseY + segmentH * (index + 0.5), options.z, size, segmentH, size),
    );
  }

  const bodyTop = baseY + segments * segmentH;
  pieces.push(block('wood', options.x, bodyTop + 0.15, options.z, platformSize, 0.3, platformSize));
  return { pieces, topY: bodyTop + 0.3 };
}

export interface CrateStackOptions {
  x: number;
  z: number;
  baseY?: number;
  count?: number;
  size?: number;
}

/** Vertical crate stack; each crate is a separate dynamic body. */
export function crateStack(options: CrateStackOptions): StructureBuild {
  const baseY = options.baseY ?? 0.6;
  const count = options.count ?? 2;
  const size = options.size ?? 1.4;
  const pieces: LevelPiece[] = [];

  for (let index = 0; index < count; index += 1) {
    pieces.push(
      block(
        'crate',
        options.x,
        baseY + size * (index + 0.5),
        options.z,
        size,
        size,
        size,
        { yaw: index % 2 === 0 ? -0.1 : 0.1 },
      ),
    );
  }
  return { pieces, topY: baseY + count * size };
}

export function crate(
  x: number,
  z: number,
  baseY: number,
  size = 1.4,
  yaw = 0,
): { piece: LevelPiece; topY: number } {
  return {
    piece: block('crate', x, baseY + size / 2, z, size, size, size, { yaw }),
    topY: baseY + size,
  };
}

/** Low barrier; dynamic so it can be knocked into the structure behind it. */
export function wall(
  x: number,
  z: number,
  baseY: number,
  width: number,
  height: number,
  depth: number,
  kind: 'stone' | 'wood' = 'stone',
): LevelPiece {
  return block(kind, x, baseY + height / 2, z, width, height, depth);
}

/**
 * Bridge plank resting on supports whose walkable tops are at `supportTop`.
 * The plank's own walkable top is `supportTop + thickness`.
 */
export function bridge(
  x1: number,
  x2: number,
  z: number,
  supportTop: number,
  depth = 1.4,
  thickness = 0.3,
): { piece: LevelPiece; topY: number } {
  return {
    piece: block('wood', (x1 + x2) / 2, supportTop + thickness / 2, z, x2 - x1, thickness, depth),
    topY: supportTop + thickness,
  };
}
