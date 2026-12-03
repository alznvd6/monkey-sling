import * as THREE from 'three';
import { createSlingshot } from '../entities/createSlingshot';
import type { SlingshotModel } from '../entities/createSlingshot';
import { createCoconutModel } from '../entities/Projectile';
import type { BlockPhysicsRole } from '../entities/DestructibleBlock';
import { GROUND_Y } from './createEnvironment';
import { disposeObject3D } from '../core/dispose';

export type LevelPieceKind = 'wood' | 'stone' | 'crate';

export interface LevelPiece {
  kind: LevelPieceKind;
  /** Piece centre in level space; Y is relative to the island ground plane. */
  position: readonly [number, number, number];
  size: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  /** Physics role; defaults to a dynamic body. */
  physics?: BlockPhysicsRole;
  /** Stable id so other pieces (or decor) can mount onto this one. */
  id?: string;
  /** Id of the piece this visual should be parented to (decorative trim). */
  mount?: string;
}

export interface LevelPieceInstance {
  object: THREE.Object3D;
  kind: LevelPieceKind;
  size: readonly [number, number, number];
  physics: BlockPhysicsRole;
}

/**
 * A monkey target placement. Coordinates use the same convention as
 * `LevelPiece.position`: X/Z are authored (level space) and Y is relative to
 * the island plateau. The platform's top surface is the point where the
 * monkey stands; the entity lifts its body onto it.
 */
export interface MonkeyPlacement {
  /** Stable per-level target id; never derived from a visual object name. */
  id: string;
  position: readonly [number, number, number];
  /**
   * Optional world-space yaw override in radians. When omitted, the monkey is
   * turned to face the slingshot (world -X for the current levels), so level
   * data does not need to repeat the orientation.
   */
  facing?: number;
}

export interface LevelStarThresholds {
  /** Minimum final score for one/two/three stars. */
  one: number;
  two: number;
  three: number;
}

export interface LevelScoring {
  /** Points awarded per monkey eliminated (once). */
  pointsPerMonkey: number;
  /** Bonus per unused projectile, awarded once on victory. */
  unusedShotBonus: number;
  stars: LevelStarThresholds;
}

export interface PlayableArea {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface LevelConfig {
  id: string;
  name: string;
  maxShots: number;
  slingshot: {
    position: readonly [number, number, number];
    rotationY?: number;
  };
  target: {
    /** Structure centre in level space XZ; pieces are laid out around it. */
    pivot: readonly [number, number];
    rotationY?: number;
  };
  /** World-space extents used for framing and documented level dimensions. */
  playableArea?: PlayableArea;
  projectileRadius: number;
  pieces: readonly LevelPiece[];
  monkeys: readonly MonkeyPlacement[];
  scoring: LevelScoring;
}

export interface Level {
  group: THREE.Group;
  /** The data-driven configuration this level was built from. */
  config: LevelConfig;
  slingshot: THREE.Group;
  /** Measured slingshot geometry and pouch/band handles for gameplay input. */
  slingshotModel: SlingshotModel;
  target: THREE.Group;
  projectile: THREE.Object3D;
  /** Every structural piece with its authored physics role. */
  pieces: LevelPieceInstance[];
  /** World bounds of the structures, targets, and slingshot for camera framing. */
  bounds: THREE.Box3;
  dispose(): void;
}

interface LevelMaterials {
  wood: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  crate: THREE.MeshStandardMaterial;
  crateDark: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial[];
  pole: THREE.MeshStandardMaterial;
  flag: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  coconut: THREE.MeshStandardMaterial;
  coconutSpot: THREE.MeshStandardMaterial;
}

function createMaterials(): LevelMaterials {
  return {
    wood: new THREE.MeshStandardMaterial({ color: 0xb57b45, roughness: 0.86 }),
    woodLight: new THREE.MeshStandardMaterial({ color: 0xca9258, roughness: 0.82 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x7b4f2d, roughness: 0.9 }),
    crate: new THREE.MeshStandardMaterial({ color: 0xc08a50, roughness: 0.88 }),
    crateDark: new THREE.MeshStandardMaterial({ color: 0x84552f, roughness: 0.92 }),
    stone: [
      new THREE.MeshStandardMaterial({ color: 0xa3a596, roughness: 0.95, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0x8c9082, roughness: 0.96, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0xb7b8a6, roughness: 0.94, flatShading: true }),
    ],
    pole: new THREE.MeshStandardMaterial({ color: 0x6f4829, roughness: 0.9 }),
    flag: new THREE.MeshStandardMaterial({
      color: 0xf0793f,
      roughness: 0.8,
      side: THREE.DoubleSide,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xffc857,
      roughness: 0.35,
      metalness: 0.45,
    }),
    coconut: new THREE.MeshStandardMaterial({ color: 0x7b4f2d, roughness: 0.7 }),
    coconutSpot: new THREE.MeshStandardMaterial({ color: 0x3d2415, roughness: 0.85 }),
  };
}

function createCrate(
  size: readonly [number, number, number],
  materials: LevelMaterials,
): THREE.Group {  const [width, height, depth] = size;
  const crate = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.96, height * 0.96, depth * 0.96),
    materials.crate,
  );
  body.castShadow = true;
  body.receiveShadow = true;
  crate.add(body);

  const rimGeometry = new THREE.BoxGeometry(width * 1.02, height * 0.08, depth * 1.02);
  for (const y of [-height * 0.44, height * 0.44]) {
    const rim = new THREE.Mesh(rimGeometry, materials.crateDark);
    rim.position.y = y;
    rim.castShadow = true;
    crate.add(rim);
  }

  const diagonal = Math.sqrt(width * width + height * height) * 0.82;
  const plankGeometry = new THREE.BoxGeometry(diagonal, height * 0.1, depth * 0.04);
  for (const angle of [Math.PI / 4, -Math.PI / 4]) {
    const plank = new THREE.Mesh(plankGeometry, materials.crateDark);
    plank.position.z = depth * 0.5;
    plank.rotation.z = angle;
    plank.castShadow = true;
    crate.add(plank);
  }

  return crate;
}

function addPiece(
  group: THREE.Group,
  piece: LevelPiece,
  materials: LevelMaterials,
  index: number,
  pivotX: number,
  pivotZ: number,
): THREE.Object3D {
  const position = new THREE.Vector3(
    piece.position[0] - pivotX,
    piece.position[1],
    piece.position[2] - pivotZ,
  );

  if (piece.kind === 'crate') {
    const crate = createCrate(piece.size, materials);
    crate.position.copy(position);
    if (piece.rotation) {
      crate.rotation.set(...piece.rotation);
    }
    group.add(crate);
    return crate;
  }

  const material =
    piece.kind === 'stone'
      ? materials.stone[index % materials.stone.length]
      : index % 3 === 0
        ? materials.woodLight
        : materials.wood;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...piece.size), material);
  mesh.position.copy(position);
  if (piece.rotation) {
    mesh.rotation.set(...piece.rotation);
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addBanner(
  group: THREE.Group,
  materials: LevelMaterials,
  structureYaw: number,
): THREE.Group {
  const banner = new THREE.Group();
  banner.name = 'banner';

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.075, 2.2, 6),
    materials.pole,
  );
  pole.position.set(0, 6.1, -1.3);
  pole.castShadow = true;
  banner.add(pole);

  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0);
  flagShape.lineTo(1.55, 0.36);
  flagShape.lineTo(0, 0.86);
  flagShape.closePath();

  const flag = new THREE.Mesh(new THREE.ShapeGeometry(flagShape), materials.flag);
  flag.position.set(0.06, 6.2, -1.3);
  // Counter the structure yaw so the flat flag still reads from the side camera.
  flag.rotation.y = -0.12 - structureYaw;
  flag.castShadow = true;
  banner.add(flag);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), materials.gold);
  finial.position.set(0, 7.2, -1.3);
  finial.castShadow = true;
  banner.add(finial);

  group.add(banner);
  return banner;
}

export function createLevel(config: LevelConfig): Level {
  const group = new THREE.Group();
  group.name = `level-${config.id}`;

  const materials = createMaterials();

  const [targetX, targetZ] = config.target.pivot;
  const targetYaw = config.target.rotationY ?? 0;
  const target = new THREE.Group();
  target.name = `target-${config.id}`;
  target.position.set(targetX, GROUND_Y, targetZ);
  target.rotation.y = targetYaw;
  group.add(target);

  const pieces: LevelPieceInstance[] = config.pieces.map((piece, index) => ({
    object: addPiece(target, piece, materials, index, targetX, targetZ),
    kind: piece.kind,
    size: piece.size,
    physics: piece.physics ?? 'dynamic',
  }));

  // Decorative trim is mounted on the piece it visually leans against so it
  // follows that piece when physics moves it, without needing a collider.
  target.updateMatrixWorld(true);
  for (const [index, piece] of config.pieces.entries()) {
    if (!piece.mount) {
      continue;
    }
    const mountIndex = config.pieces.findIndex((candidate) => candidate.id === piece.mount);
    if (mountIndex !== -1) {
      pieces[mountIndex].object.attach(pieces[index].object);
    }
  }

  const banner = addBanner(target, materials, targetYaw);
  const frontPlank = config.pieces.findIndex((piece) => piece.id === 'front-plank');
  if (frontPlank !== -1) {
    pieces[frontPlank].object.attach(banner);
  }

  const slingshotModel = createSlingshot();
  slingshotModel.group.position.set(
    config.slingshot.position[0],
    GROUND_Y + config.slingshot.position[1],
    config.slingshot.position[2],
  );
  slingshotModel.group.rotation.y = config.slingshot.rotationY ?? 0;
  group.add(slingshotModel.group);

  const projectile = createCoconutModel(
    config.projectileRadius,
    materials.coconut,
    materials.coconutSpot,
  );
  projectile.position
    .copy(slingshotModel.launchAnchor)
    .applyQuaternion(slingshotModel.group.quaternion)
    .add(slingshotModel.group.position);
  group.add(projectile);

  group.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  for (const piece of pieces) {
    bounds.expandByObject(piece.object, true);
  }
  bounds.expandByObject(slingshotModel.group, true);

  const feet = new THREE.Vector3();
  const headroom = new THREE.Vector3(0, 1.6, 0);
  for (const placement of config.monkeys) {
    feet.set(
      placement.position[0] - targetX,
      placement.position[1],
      placement.position[2] - targetZ,
    );
    target.localToWorld(feet);
    bounds.expandByPoint(feet);
    bounds.expandByPoint(feet.clone().add(headroom));
  }

  if (config.playableArea) {
    const area = config.playableArea;
    for (const [x, z] of [
      [area.minX, area.minZ],
      [area.minX, area.maxZ],
      [area.maxX, area.minZ],
      [area.maxX, area.maxZ],
    ]) {
      bounds.expandByPoint(new THREE.Vector3(x, GROUND_Y, z));
    }
  }
  bounds.expandByScalar(0.4);

  return {
    group,
    config,
    slingshot: slingshotModel.group,
    slingshotModel,
    target,
    projectile,
    pieces,
    bounds,
    dispose(): void {
      disposeObject3D(group);
      group.clear();
    },
  };
}
