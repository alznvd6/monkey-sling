import * as THREE from 'three';

export interface SlingshotModel {
  group: THREE.Group;
  /** Local-space projectile centre at rest (the launch anchor). */
  launchAnchor: THREE.Vector3;
  /** Local-space pouch cup centre at rest. */
  pouchRest: THREE.Vector3;
  /** Local-space offset from the pouch cup to the projectile centre. */
  projectileOffset: THREE.Vector3;
  /** Local-space fork tips where the bands attach. */
  leftTip: THREE.Vector3;
  rightTip: THREE.Vector3;
  /** Moves the pouch cup and stretches both bands to a slingshot-local point. */
  setPouch(local: THREE.Vector3): void;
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

  const add = (mesh: THREE.Mesh, parent: THREE.Object3D = group): THREE.Mesh => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // The upper fork is a rigid assembly that pivots at the lashing. Rotating it
  // about this point swings the arms from the XY plane into the YZ plane, so
  // the tips straddle the +X firing axis instead of sitting in its plane.
  const FORK_PIVOT_Y = 1.55;
  const FORK_YAW = -Math.PI / 2;
  const forkPivot = new THREE.Vector3(0, FORK_PIVOT_Y, 0);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const fork = new THREE.Group();
  fork.name = 'slingshot-fork';
  fork.position.copy(forkPivot);
  fork.rotation.y = FORK_YAW;
  group.add(fork);

  /** Maps a fork-local point to slingshot-local space after the pivot yaw. */
  const forkToSlingshot = (p: THREE.Vector3): THREE.Vector3 =>
    p.clone().applyAxisAngle(yAxis, FORK_YAW).add(forkPivot);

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

  // Fork arms are swung an extra 10 degrees outward about the lashing pivot so
  // the included opening reaches ~56.7 degrees and the loaded projectile clears
  // both arms with a real margin (the original 36.7-degree V left ~0.03 units).
  const ARM_TILT = 0.32;
  const ARM_SPREAD = THREE.MathUtils.degToRad(10);

  /** Rotates a pivot-space point in the arm plane (YZ after the group yaw). */
  const swing = (p: THREE.Vector3, angle: number): THREE.Vector3 =>
    new THREE.Vector3(
      p.x * Math.cos(angle) - p.y * Math.sin(angle),
      p.x * Math.sin(angle) + p.y * Math.cos(angle),
      0,
    );

  const leftArm = add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.05, 8), woodLight),
    fork,
  );
  leftArm.position.copy(swing(new THREE.Vector3(-0.48, 2.35 - FORK_PIVOT_Y, 0), ARM_SPREAD));
  leftArm.rotation.z = ARM_TILT + ARM_SPREAD;

  const rightArm = add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.05, 8), woodLight),
    fork,
  );
  rightArm.position.copy(swing(new THREE.Vector3(0.48, 2.35 - FORK_PIVOT_Y, 0), -ARM_SPREAD));
  rightArm.rotation.z = -(ARM_TILT + ARM_SPREAD);

  const leftTip = swing(new THREE.Vector3(-0.8, 3.32 - FORK_PIVOT_Y, 0), ARM_SPREAD);
  const rightTip = swing(new THREE.Vector3(0.8, 3.32 - FORK_PIVOT_Y, 0), -ARM_SPREAD);

  const leftCap = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), wood), fork);
  leftCap.position.copy(leftTip);

  const rightCap = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), wood), fork);
  rightCap.position.copy(rightTip);

  const lashing = add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 6, 14), leather));
  lashing.rotation.x = Math.PI / 2;
  lashing.position.y = FORK_PIVOT_Y;

  const pouchPoint = new THREE.Vector3(-1.18, 2.62, 0);
  const projectileOffset = new THREE.Vector3(0.04, 0.24, 0);

  // Tips are expressed in slingshot-local space. Bands are reusable cylinder
  // meshes stretched from these fixed anchors to the moving pouch each frame,
  // so dragging never rebuilds geometry.
  const leftTipInSlingshot = forkToSlingshot(leftTip);
  const rightTipInSlingshot = forkToSlingshot(rightTip);

  const bandGeometry = new THREE.CylinderGeometry(0.055, 0.055, 1, 6, 1, true);
  bandGeometry.translate(0, 0.5, 0);
  const leftBand = add(new THREE.Mesh(bandGeometry, band));
  const rightBand = add(new THREE.Mesh(bandGeometry, band));

  const pouch = add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), leather));
  pouch.position.copy(pouchPoint);
  pouch.scale.set(0.31, 0.23, 0.16);
  pouch.rotation.z = -0.24;

  const bandAxis = new THREE.Vector3(0, 1, 0);
  const bandDir = new THREE.Vector3();
  const stretchBand = (mesh: THREE.Mesh, anchor: THREE.Vector3, target: THREE.Vector3): void => {
    bandDir.subVectors(target, anchor);
    const length = bandDir.length();
    if (length < 1e-4) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mesh.position.copy(anchor);
    mesh.quaternion.setFromUnitVectors(bandAxis, bandDir.multiplyScalar(1 / length));
    mesh.scale.set(1, length, 1);
  };

  const setPouch = (local: THREE.Vector3): void => {
    pouch.position.copy(local);
    stretchBand(leftBand, leftTipInSlingshot, local);
    stretchBand(rightBand, rightTipInSlingshot, local);
  };
  setPouch(pouchPoint);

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
    launchAnchor: pouchPoint.clone().add(projectileOffset),
    pouchRest: pouchPoint.clone(),
    projectileOffset: projectileOffset.clone(),
    leftTip: leftTipInSlingshot.clone(),
    rightTip: rightTipInSlingshot.clone(),
    setPouch,
  };
}
