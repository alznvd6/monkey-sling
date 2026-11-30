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
  projectileRadius: number;
  pieces: readonly LevelPiece[];
}

export interface Level {
  group: THREE.Group;
  slingshot: THREE.Group;
  /** Measured slingshot geometry and pouch/band handles for gameplay input. */
  slingshotModel: SlingshotModel;
  target: THREE.Group;
  projectile: THREE.Object3D;
  /** Every structural piece with its authored physics role. */
  pieces: LevelPieceInstance[];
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

    // Wooden crossbeam (deepened from 1.2 to 2.4 so the platform planks rest
    // on a real support instead of a 2.5 cm knife edge) and the decorative
    // braces that are mounted to it.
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
};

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

export function createLevel(config: LevelConfig = LEVEL_1_1): Level {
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

  return {
    group,
    slingshot: slingshotModel.group,
    slingshotModel,
    target,
    projectile,
    pieces,
    dispose(): void {
      disposeObject3D(group);
      group.clear();
    },
  };
}
