import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { disposeObject3D } from '../core/dispose';
import { createRandom, randomRange } from './random';
import type { Random } from './random';

/** Height of the grassy island plateau. Level objects sit on this plane. */
export const GROUND_Y = 1.4;

const UP = new THREE.Vector3(0, 1, 0);

interface PalmSpot {
  x: number;
  z: number;
  height: number;
  lean: number;
  scale: number;
}

const PALM_SPOTS: readonly PalmSpot[] = [
  { x: -22, z: -11, height: 9.6, lean: 1.1, scale: 1.05 },
  { x: -18, z: 12, height: 8.4, lean: 0.9, scale: 0.95 },
  { x: -9, z: -20, height: 10.2, lean: 1.3, scale: 1.1 },
  { x: 4, z: -21, height: 8.2, lean: 0.8, scale: 0.9 },
  { x: 17, z: -16, height: 9.1, lean: 1.2, scale: 1.0 },
  { x: 23, z: -3, height: 10.5, lean: 1.0, scale: 1.12 },
  { x: 22, z: 12, height: 8.3, lean: 0.9, scale: 0.92 },
  { x: 9, z: 21, height: 7.9, lean: 1.1, scale: 0.88 },
  { x: -6, z: 22, height: 8.7, lean: 0.7, scale: 0.98 },
  { x: -24, z: 2, height: 9.9, lean: 1.2, scale: 1.08 },
  { x: 14, z: -8, height: 7.2, lean: 0.8, scale: 0.82 },
];

interface EnvironmentMaterials {
  sand: THREE.MeshStandardMaterial;
  sandDark: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  grassDark: THREE.MeshStandardMaterial;
  grassHill: THREE.MeshStandardMaterial;
  dirt: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  leaf: THREE.MeshStandardMaterial;
  leafLight: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  bush: THREE.MeshStandardMaterial;
  grassBlade: THREE.MeshStandardMaterial;
  flowerStem: THREE.MeshStandardMaterial;
  flowerBloom: THREE.MeshStandardMaterial;
  cloud: THREE.MeshStandardMaterial;
  distantTree: THREE.MeshStandardMaterial;
  foam: THREE.MeshBasicMaterial;
}

interface EnvironmentAssets {
  materials: EnvironmentMaterials;
  frondGeometry: THREE.BufferGeometry;
  sphereGeometry: THREE.SphereGeometry;
  bushGeometry: THREE.BufferGeometry;
  rockGeometry: THREE.BufferGeometry;
  grassBladeGeometry: THREE.BufferGeometry;
  flowerStemGeometry: THREE.BufferGeometry;
  flowerBloomGeometry: THREE.BufferGeometry;
  cloudGeometry: THREE.BufferGeometry;
}

interface PalmCrown {
  group: THREE.Group;
  crown: THREE.Object3D;
  phase: number;
}

interface DriftingCloud {
  object: THREE.Object3D;
  speed: number;
}

export interface Environment {
  group: THREE.Group;
  update(delta: number, elapsed: number): void;
  dispose(): void;
}

function createMaterials(): EnvironmentMaterials {
  return {
    sand: new THREE.MeshStandardMaterial({ color: 0xf2d7a1, roughness: 0.96 }),
    sandDark: new THREE.MeshStandardMaterial({ color: 0xdcb87e, roughness: 0.98 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x5cba4e, roughness: 0.92 }),
    grassDark: new THREE.MeshStandardMaterial({ color: 0x49a441, roughness: 0.94 }),
    grassHill: new THREE.MeshStandardMaterial({ color: 0x55b148, roughness: 0.93 }),
    dirt: new THREE.MeshStandardMaterial({ color: 0xcaa369, roughness: 1 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x8a5a37, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({
      color: 0x3eaa4f,
      roughness: 0.82,
      side: THREE.DoubleSide,
    }),
    leafLight: new THREE.MeshStandardMaterial({
      color: 0x63c85c,
      roughness: 0.8,
      side: THREE.DoubleSide,
    }),
    rock: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      flatShading: true,
    }),
    bush: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      flatShading: true,
    }),
    grassBlade: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
    flowerStem: new THREE.MeshStandardMaterial({ color: 0x4a9e42, roughness: 0.9 }),
    flowerBloom: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7,
      flatShading: true,
    }),
    cloud: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.32,
      roughness: 1,
      transparent: true,
      opacity: 0.94,
    }),
    distantTree: new THREE.MeshStandardMaterial({ color: 0x3f9452, roughness: 0.95 }),
    foam: new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}

function createFrondGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.55, 0.44, 1.9, 0.5, 3.9, 0.04);
  shape.bezierCurveTo(1.9, -0.4, 0.55, -0.36, 0, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 8,
  });
  geometry.rotateX(-Math.PI / 2);

  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const droop = Math.pow(x / 3.9, 2) * 1.25;
    position.setY(i, position.getY(i) - droop);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Merges transformed geometries into one mesh and disposes the inputs.
 * Returns null when the inputs have incompatible attributes.
 */
function mergeIntoMesh(
  geometries: THREE.BufferGeometry[],
  material: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh | null {
  if (geometries.length === 0) {
    return null;
  }

  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());

  if (!merged) {
    return null;
  }

  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

function createPalmTree(
  assets: EnvironmentAssets,
  spot: PalmSpot,
  random: Random,
): PalmCrown {
  const palm = new THREE.Group();
  const segments = 6;
  const leanAngle = random() * Math.PI * 2;
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const bend = Math.pow(t, 1.8) * spot.lean;
    points.push(
      new THREE.Vector3(
        Math.cos(leanAngle) * bend,
        t * spot.height,
        Math.sin(leanAngle) * bend,
      ),
    );
  }

  // One merged trunk mesh instead of six stacked cylinder meshes.
  const trunkGeometries: THREE.BufferGeometry[] = [];
  const unitScale = new THREE.Vector3(1, 1, 1);

  for (let i = 0; i < segments; i += 1) {
    const start = points[i];
    const end = points[i + 1];
    const direction = end.clone().sub(start);
    const length = direction.length();
    const bottomRadius = THREE.MathUtils.lerp(0.36, 0.16, i / segments);
    const topRadius = THREE.MathUtils.lerp(0.36, 0.16, (i + 1) / segments);
    const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, length, 7, 1);
    const matrix = new THREE.Matrix4().compose(
      start.clone().add(end).multiplyScalar(0.5),
      new THREE.Quaternion().setFromUnitVectors(UP, direction.normalize()),
      unitScale,
    );

    trunkGeometries.push(geometry.applyMatrix4(matrix));
  }

  const trunk = mergeIntoMesh(trunkGeometries, assets.materials.trunk);
  if (trunk) {
    palm.add(trunk);
  }

  const crown = new THREE.Group();
  crown.position.copy(points[segments]);
  palm.add(crown);

  // Crown base and coconuts share the trunk material, so they merge together.
  const crownGeometries: THREE.BufferGeometry[] = [];
  const crownBase = assets.sphereGeometry
    .clone()
    .applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(0, 0, 0),
        new THREE.Quaternion(),
        new THREE.Vector3(0.56, 0.42, 0.56),
      ),
    );
  crownGeometries.push(crownBase);

  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI * 2 + 0.4;
    const scale = randomRange(random, 0.2, 0.27);
    const coconut = assets.sphereGeometry
      .clone()
      .applyMatrix4(
        new THREE.Matrix4().compose(
          new THREE.Vector3(
            Math.cos(angle) * 0.32,
            -0.18 - randomRange(random, 0, 0.12),
            Math.sin(angle) * 0.32,
          ),
          new THREE.Quaternion(),
          new THREE.Vector3(scale, scale, scale),
        ),
      );
    crownGeometries.push(coconut);
  }

  const crownCore = mergeIntoMesh(crownGeometries, assets.materials.trunk);
  if (crownCore) {
    crown.add(crownCore);
  }

  // Fronds merge into one mesh per material: two draws per crown.
  const frondCount = 9;
  const frondBatches: [THREE.BufferGeometry[], THREE.BufferGeometry[]] = [[], []];
  const frondTransform = new THREE.Object3D();

  for (let i = 0; i < frondCount; i += 1) {
    frondTransform.rotation.set(
      randomRange(random, -0.06, 0.06),
      (i / frondCount) * Math.PI * 2 + randomRange(random, -0.16, 0.16),
      0,
    );
    frondTransform.scale.setScalar(randomRange(random, 0.86, 1.08));
    frondTransform.updateMatrix();

    frondBatches[i % 2].push(
      assets.frondGeometry.clone().applyMatrix4(frondTransform.matrix),
    );
  }

  const frondMeshA = mergeIntoMesh(frondBatches[0], assets.materials.leaf);
  const frondMeshB = mergeIntoMesh(frondBatches[1], assets.materials.leafLight);
  if (frondMeshA) {
    crown.add(frondMeshA);
  }
  if (frondMeshB) {
    crown.add(frondMeshB);
  }

  palm.position.set(spot.x, GROUND_Y, spot.z);
  palm.scale.setScalar(spot.scale);

  return { group: palm, crown, phase: random() * Math.PI * 2 };
}

function addPalmTrees(
  group: THREE.Group,
  assets: EnvironmentAssets,
  random: Random,
): PalmCrown[] {
  const crowns: PalmCrown[] = [];

  for (const spot of PALM_SPOTS) {
    const palm = createPalmTree(assets, spot, random);
    group.add(palm.group);
    crowns.push(palm);
  }

  return crowns;
}

function addClouds(
  group: THREE.Group,
  assets: EnvironmentAssets,
  random: Random,
): DriftingCloud[] {
  const clouds: DriftingCloud[] = [];
  const layout = [
    [-55, 36, -95],
    [48, 42, -115],
    [-120, 32, -55],
    [140, 40, -80],
    [10, 48, -145],
    [185, 38, -125],
  ] as const;

  for (const [x, y, z] of layout) {
    const cloud = new THREE.Group();
    cloud.position.set(x, y, z);

    const puffs = 5;
    const puffGeometries: THREE.BufferGeometry[] = [];
    for (let i = 0; i < puffs; i += 1) {
      puffGeometries.push(
        assets.cloudGeometry.clone().applyMatrix4(
          new THREE.Matrix4().compose(
            new THREE.Vector3(
              (i - (puffs - 1) / 2) * randomRange(random, 3.4, 4.8),
              randomRange(random, -1.1, 1.1),
              randomRange(random, -1.6, 1.6),
            ),
            new THREE.Quaternion(),
            new THREE.Vector3(
              randomRange(random, 4.2, 7.4),
              randomRange(random, 1.7, 2.8),
              randomRange(random, 3.4, 5.4),
            ),
          ),
        ),
      );
    }

    const puffsMesh = mergeIntoMesh(
      puffGeometries,
      assets.materials.cloud,
      false,
      false,
    );
    if (puffsMesh) {
      cloud.add(puffsMesh);
    }

    group.add(cloud);
    clouds.push({ object: cloud, speed: randomRange(random, 0.55, 1.15) });
  }

  return clouds;
}

function addDistantIsland(
  group: THREE.Group,
  assets: EnvironmentAssets,
  x: number,
  z: number,
  scale: number,
): void {
  const island = new THREE.Group();
  island.position.set(x, 0, z);

  const sand = new THREE.Mesh(assets.sphereGeometry, assets.materials.sandDark);
  sand.scale.set(17 * scale, 5.4 * scale, 17 * scale);
  sand.position.y = -4.2 * scale;
  island.add(sand);

  const grass = new THREE.Mesh(assets.sphereGeometry, assets.materials.grassDark);
  grass.scale.set(14.5 * scale, 6.2 * scale, 14.5 * scale);
  grass.position.y = -2 * scale;
  island.add(grass);

  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI * 2 + 0.5;
    const tree = new THREE.Mesh(
      new THREE.ConeGeometry(1.7 * scale, 5.4 * scale, 6),
      assets.materials.distantTree,
    );
    tree.position.set(
      Math.cos(angle) * 4.5 * scale,
      3.3 * scale,
      Math.sin(angle) * 4.5 * scale,
    );
    island.add(tree);
  }

  group.add(island);
}

function addBushes(
  group: THREE.Group,
  assets: EnvironmentAssets,
  random: Random,
): void {
  const clusters = [
    [-21, 8],
    [-19, -5],
    [21, -9],
    [23, 9],
    [-4, 20],
    [12, 19],
    [-12, 17],
    [18, 9],
    [-16, 9],
    [3, -18],
  ] as const;
  const perCluster = 5;
  const mesh = new THREE.InstancedMesh(
    assets.bushGeometry,
    assets.materials.bush,
    clusters.length * perCluster,
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let index = 0;

  for (const [clusterX, clusterZ] of clusters) {
    for (let i = 0; i < perCluster; i += 1) {
      const angle = random() * Math.PI * 2;
      const radius = randomRange(random, 0, 1.6);
      const scale = randomRange(random, 0.55, 1.15);

      dummy.position.set(
        clusterX + Math.cos(angle) * radius,
        GROUND_Y + scale * 0.42,
        clusterZ + Math.sin(angle) * radius,
      );
      dummy.scale.set(scale, scale * randomRange(random, 0.7, 1), scale);
      dummy.rotation.set(
        random() * 0.4,
        random() * Math.PI * 2,
        random() * 0.4,
      );
      dummy.updateMatrix();

      mesh.setMatrixAt(index, dummy.matrix);
      color.setHSL(
        0.29 + random() * 0.04,
        0.45 + random() * 0.15,
        0.32 + random() * 0.1,
      );
      mesh.setColorAt(index, color);
      index += 1;
    }
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addRocks(
  group: THREE.Group,
  assets: EnvironmentAssets,
  random: Random,
): void {
  const inlandCount = 22;
  const shoreCount = 9;
  const mesh = new THREE.InstancedMesh(
    assets.rockGeometry,
    assets.materials.rock,
    inlandCount + shoreCount,
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let index = 0;

  for (let i = 0; i < inlandCount; i += 1) {
    // Keep inland rocks out of the play lane so they never obstruct the
    // slingshot-to-fort corridor.
    let x = 0;
    let z = 0;
    let attempts = 0;
    do {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 24;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;
      attempts += 1;
    } while (attempts < 10 && isInPlayLane(x, z));

    const scale = randomRange(random, 0.35, 1.05);

    dummy.position.set(x, GROUND_Y + scale * 0.28, z);
    dummy.scale.set(
      scale * randomRange(random, 0.8, 1.3),
      scale * randomRange(random, 0.55, 0.9),
      scale * randomRange(random, 0.8, 1.3),
    );
    dummy.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
    dummy.updateMatrix();

    mesh.setMatrixAt(index, dummy.matrix);
    color.setHSL(0.1, 0.04, 0.42 + random() * 0.14);
    mesh.setColorAt(index, color);
    index += 1;
  }

  for (let i = 0; i < shoreCount; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = randomRange(random, 28.5, 31);
    const scale = randomRange(random, 0.8, 1.7);

    dummy.position.set(
      Math.cos(angle) * radius,
      -0.55 + scale * 0.3,
      Math.sin(angle) * radius,
    );
    dummy.scale.set(
      scale * randomRange(random, 0.9, 1.4),
      scale * randomRange(random, 0.55, 0.85),
      scale * randomRange(random, 0.9, 1.4),
    );
    dummy.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
    dummy.updateMatrix();

    mesh.setMatrixAt(index, dummy.matrix);
    color.setHSL(0.1, 0.04, 0.4 + random() * 0.12);
    mesh.setColorAt(index, color);
    index += 1;
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

function isInPlayLane(x: number, z: number): boolean {
  return x > -17 && x < 19 && Math.abs(z) < 6;
}

function addGrass(
  group: THREE.Group,
  assets: EnvironmentAssets,
  random: Random,
): void {
  const count = 300;
  const mesh = new THREE.InstancedMesh(
    assets.grassBladeGeometry,
    assets.materials.grassBlade,
    count,
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    let x = 0;
    let z = 0;
    let attempts = 0;

    do {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 25.5;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;
      attempts += 1;
    } while (attempts < 8 && isInPlayLane(x, z) && random() < 0.72);

    const scale = randomRange(random, 0.55, 1.35);
    dummy.position.set(x, GROUND_Y, z);
    dummy.scale.set(scale, scale * randomRange(random, 0.8, 1.3), scale);
    dummy.rotation.set(
      randomRange(random, -0.12, 0.12),
      random() * Math.PI * 2,
      randomRange(random, -0.12, 0.12),
    );
    dummy.updateMatrix();

    mesh.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.27 + random() * 0.06, 0.45 + random() * 0.2, 0.3 + random() * 0.16);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addFlowers(
  group: THREE.Group,
  assets: EnvironmentAssets,
  random: Random,
): void {
  const count = 58;
  const stems = new THREE.InstancedMesh(
    assets.flowerStemGeometry,
    assets.materials.flowerStem,
    count,
  );
  const blooms = new THREE.InstancedMesh(
    assets.flowerBloomGeometry,
    assets.materials.flowerBloom,
    count,
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const petals = [0xff8fa3, 0xffd166, 0xfff3e0, 0xf284d8];

  for (let i = 0; i < count; i += 1) {
    let x = 0;
    let z = 0;
    let attempts = 0;

    do {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 23.5;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;
      attempts += 1;
    } while (attempts < 8 && isInPlayLane(x, z) && random() < 0.6);

    const scale = randomRange(random, 0.75, 1.25);
    const height = 0.55 * scale;

    dummy.position.set(x, GROUND_Y + height * 0.5, z);
    dummy.scale.set(scale, scale, scale);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.updateMatrix();
    stems.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, GROUND_Y + height, z);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    blooms.setMatrixAt(i, dummy.matrix);

    color.setHex(petals[Math.floor(random() * petals.length)] ?? 0xfff3e0);
    blooms.setColorAt(i, color);
  }

  stems.instanceMatrix.needsUpdate = true;
  blooms.instanceMatrix.needsUpdate = true;
  if (blooms.instanceColor) {
    blooms.instanceColor.needsUpdate = true;
  }
  blooms.castShadow = false;
  group.add(stems, blooms);
}

function addClearing(
  group: THREE.Group,
  material: THREE.Material,
  x: number,
  z: number,
  radiusX: number,
  radiusZ: number,
): void {
  const geometry = new THREE.CircleGeometry(1, 44);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(radiusX, radiusZ, 1);
  mesh.position.set(x, GROUND_Y + 0.015, z);
  mesh.receiveShadow = true;
  group.add(mesh);
}

function createSky(): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(0x1f86e0) },
      horizonColor: { value: new THREE.Color(0xd6f7ff) },
      bottomColor: { value: new THREE.Color(0x9fe4f5) },
      offset: { value: 14 },
      exponent: { value: 0.55 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPosition;

      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vWorldPosition;

      void main() {
        float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
        vec3 sky = mix(horizonColor, topColor, pow(max(h, 0.0), exponent));
        vec3 color = mix(bottomColor, sky, smoothstep(-0.2, 0.06, h));
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });

  const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 20), material);
  sky.renderOrder = -1;
  return sky;
}

function createOcean(): {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  uniforms: { time: { value: number } };
} {
  const geometry = new THREE.PlaneGeometry(620, 620, 72, 72);
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const nearColor = new THREE.Color(0x54ddd4);
  const midColor = new THREE.Color(0x20b0d2);
  const deepColor = new THREE.Color(0x126fa8);
  const color = new THREE.Color();

  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const distance = Math.sqrt(x * x + y * y);

    if (distance < 58) {
      color.copy(nearColor).lerp(midColor, distance / 58);
    } else {
      color.copy(midColor).lerp(deepColor, Math.min((distance - 58) / 90, 1));
    }

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const uniforms = { time: { value: 0 } };
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.03,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.time;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float waveA = sin(position.x * 0.055 + uTime * 0.85) * 0.1;
        float waveB = cos(position.y * 0.075 + uTime * 0.62) * 0.08;
        transformed.z += waveA + waveB;`,
      );
  };
  material.customProgramCacheKey = () => 'monkey-sling-ocean';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -1.5;

  return { mesh, material, uniforms };
}

export function createEnvironment(): Environment {
  const group = new THREE.Group();
  group.name = 'environment';

  const random = createRandom(0x51a7c0de);
  const materials = createMaterials();
  const assets: EnvironmentAssets = {
    materials,
    frondGeometry: createFrondGeometry(),
    sphereGeometry: new THREE.SphereGeometry(1, 10, 8),
    bushGeometry: new THREE.IcosahedronGeometry(1, 0),
    rockGeometry: new THREE.DodecahedronGeometry(1, 0),
    grassBladeGeometry: (() => {
      const geometry = new THREE.ConeGeometry(0.09, 0.9, 4);
      geometry.translate(0, 0.45, 0);
      return geometry;
    })(),
    flowerStemGeometry: (() => {
      const geometry = new THREE.CylinderGeometry(0.022, 0.03, 0.55, 4);
      geometry.translate(0, 0.275, 0);
      return geometry;
    })(),
    flowerBloomGeometry: new THREE.IcosahedronGeometry(0.11, 0),
    cloudGeometry: new THREE.SphereGeometry(1, 10, 8),
  };

  // Sky and ocean
  group.add(createSky());
  const ocean = createOcean();
  group.add(ocean.mesh);

  const foam = new THREE.Mesh(new THREE.RingGeometry(31.2, 33.6, 96), materials.foam);
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = -1.27;
  group.add(foam);

  // Island body
  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(30, 35, 4.4, 64, 1),
    materials.sand,
  );
  sand.position.y = -2.2;
  sand.receiveShadow = true;
  group.add(sand);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(26.5, 28.2, 1.4, 64, 1),
    materials.grass,
  );
  grass.position.y = 0.7;
  grass.castShadow = true;
  grass.receiveShadow = true;
  group.add(grass);

  const hillSpots = [
    [-20, -16, 7.5, 2.4, 6.5],
    [17, -18, 8.5, 2.8, 7],
    [23, 8, 5.5, 2, 5],
    [-23, 10, 5, 1.8, 5],
    [-2, -23, 10, 3, 6],
  ] as const;

  for (const [x, z, scaleX, scaleY, scaleZ] of hillSpots) {
    const hill = new THREE.Mesh(assets.sphereGeometry, materials.grassHill);
    hill.position.set(x, GROUND_Y - scaleY * 0.55, z);
    hill.scale.set(scaleX, scaleY, scaleZ);
    hill.receiveShadow = true;
    group.add(hill);
  }

  addClearing(group, materials.dirt, -13, 0, 5.6, 4.2);
  addClearing(group, materials.dirt, 11, 0, 9, 6.4);

  // Lighting
  const sun = new THREE.DirectionalLight(0xfff3d6, 2.7);
  sun.position.set(-30, 48, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -34;
  sun.shadow.camera.right = 34;
  sun.shadow.camera.top = 34;
  sun.shadow.camera.bottom = -34;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 130;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.5;
  // The M1 world is static, so the shadow map only needs one render.
  // Dynamic bodies in M2 will re-enable updates when they move.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  sun.target.position.set(0, 0, 0);
  group.add(sun, sun.target);

  const fill = new THREE.DirectionalLight(0xbfe6ff, 0.55);
  fill.position.set(26, 20, 32);
  group.add(fill);

  group.add(new THREE.HemisphereLight(0xcdefff, 0xf0d6a6, 1.35));
  group.add(new THREE.AmbientLight(0xffffff, 0.14));

  // Palms and greenery
  const crowns = addPalmTrees(group, assets, random);
  addBushes(group, assets, random);
  addRocks(group, assets, random);
  addGrass(group, assets, random);
  addFlowers(group, assets, random);

  // Background scenery
  const clouds = addClouds(group, assets, random);
  addDistantIsland(group, assets, -110, -150, 1.8);
  addDistantIsland(group, assets, 95, -155, 1.5);
  addDistantIsland(group, assets, 150, -50, 1.3);

  return {
    group,
    update(delta: number, elapsed: number): void {
      ocean.uniforms.time.value = elapsed;

      for (const palm of crowns) {
        palm.crown.rotation.z = Math.sin(elapsed * 0.6 + palm.phase) * 0.035;
        palm.crown.rotation.x = Math.cos(elapsed * 0.45 + palm.phase) * 0.018;
      }

      for (const cloud of clouds) {
        cloud.object.position.x += cloud.speed * delta;
        if (cloud.object.position.x > 240) {
          cloud.object.position.x = -240;
        }
      }

      const foamPulse = 1 + Math.sin(elapsed * 0.9) * 0.006;
      foam.scale.set(foamPulse, foamPulse, 1);
    },
    dispose(): void {
      sun.shadow.dispose();
      // Frond geometry is only used as a merge source, so it is not
      // reachable from the scene graph and must be released explicitly.
      assets.frondGeometry.dispose();
      disposeObject3D(group);
      group.clear();
    },
  };
}
