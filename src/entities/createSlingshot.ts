import * as THREE from 'three';

export interface SlingshotModel {
  group: THREE.Group;
  /** Local-space point where a projectile rests in the pouch. */
  pouchOffset: THREE.Vector3;
}

/** Builds the stylized wooden slingshot entirely from primitives. */
export function createSlingshot(): SlingshotModel {
  const group = new THREE.Group();
  group.name = 'slingshot';

  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6338, roughness: 0.86 });
  const woodLight = new THREE.MeshStandardMaterial({ color: 0xb47a45, roughness: 0.82 });
  const woodDark = new THREE.MeshStandardMaterial({ color: 0x6b4326, roughness: 0.9 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x4a2f24, roughness: 0.8 });
  const band = new THREE.MeshStandardMaterial({ color: 0x352724, roughness: 0.7 });
  const stone = new THREE.MeshStandardMaterial({
    color: 0x8e938c,
    roughness: 0.95,
    flatShading: true,
  });

  const add = (mesh: THREE.Mesh): THREE.Mesh => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const base = add(new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.7, 0.32, 14), woodDark));
  base.position.y = 0.16;

  const baseTop = add(new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.44, 0.18, 14), wood));
  baseTop.position.y = 0.41;

  const handle = add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 1.45, 8), wood));
  handle.position.y = 1.05;

  for (const y of [0.68, 0.98, 1.28]) {
    const grip = add(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.045, 6, 14), leather));
    grip.rotation.x = Math.PI / 2;
    grip.position.y = y;
  }

  const leftArm = add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.05, 8), woodLight));
  leftArm.position.set(-0.48, 2.35, 0);
  leftArm.rotation.z = 0.32;

  const rightArm = add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.05, 8), woodLight));
  rightArm.position.set(0.48, 2.35, 0);
  rightArm.rotation.z = -0.32;

  const leftTip = new THREE.Vector3(-0.8, 3.32, 0);
  const rightTip = new THREE.Vector3(0.8, 3.32, 0);

  const leftCap = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), wood));
  leftCap.position.copy(leftTip);

  const rightCap = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), wood));
  rightCap.position.copy(rightTip);

  const lashing = add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 6, 14), leather));
  lashing.rotation.x = Math.PI / 2;
  lashing.position.y = 1.55;

  const pouchPoint = new THREE.Vector3(-1.18, 2.62, 0);

  const leftBand = new THREE.CatmullRomCurve3([
    leftTip.clone(),
    new THREE.Vector3(-0.98, 3.02, 0),
    new THREE.Vector3(-1.12, 2.8, 0),
    pouchPoint.clone(),
  ]);
  add(new THREE.Mesh(new THREE.TubeGeometry(leftBand, 16, 0.055, 5, false), band));

  const rightBand = new THREE.CatmullRomCurve3([
    rightTip.clone(),
    new THREE.Vector3(0.24, 3.04, 0),
    new THREE.Vector3(-0.62, 2.76, 0),
    pouchPoint.clone(),
  ]);
  add(new THREE.Mesh(new THREE.TubeGeometry(rightBand, 16, 0.055, 5, false), band));

  const pouch = add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), leather));
  pouch.position.copy(pouchPoint);
  pouch.scale.set(0.31, 0.23, 0.16);
  pouch.rotation.z = -0.24;

  const pebbleGeometry = new THREE.DodecahedronGeometry(1, 0);
  const pebbles = [
    [-1.9, 0.13, 0.9],
    [1.75, 0.11, -0.85],
    [-1.55, 0.1, -1.25],
    [1.95, 0.14, 0.6],
    [0.55, 0.09, 2.0],
  ] as const;

  for (const [x, y, z] of pebbles) {
    const pebble = add(new THREE.Mesh(pebbleGeometry, stone));
    pebble.position.set(x, y, z);
    pebble.scale.set(0.24, 0.18, 0.22);
    pebble.rotation.set(x, y * 8, z);
  }

  return {
    group,
    pouchOffset: pouchPoint.clone().add(new THREE.Vector3(0.04, 0.24, 0)),
  };
}
