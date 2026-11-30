import * as THREE from 'three';
import type { Collider, RigidBody, Vector, World } from '@dimforge/rapier3d';
import type { RapierModule } from '../physics/PhysicsWorld';
import { COLLISION_GROUPS } from '../physics/CollisionGroups';
import { MATERIAL_PRESETS, PHYSICS_CONFIG } from '../physics/PhysicsConfig';
import { disposeObject3D } from '../core/dispose';

/** Coconut visual shared by the loaded pouch projectile and test shots. */
export function createCoconutModel(
  radius: number,
  shellMaterial: THREE.Material,
  spotMaterial: THREE.Material,
): THREE.Group {
  const projectile = new THREE.Group();
  projectile.name = 'projectile';

  const shell = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), shellMaterial);
  shell.castShadow = true;
  shell.receiveShadow = true;
  projectile.add(shell);

  const spotGeometry = new THREE.SphereGeometry(radius * 0.18, 8, 6);
  const spots = [
    [0.55, 0.55, 0.62],
    [-0.62, 0.2, 0.7],
    [0.1, -0.76, 0.64],
  ] as const;
  const outward = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, 1);

  for (const [x, y, z] of spots) {
    const spot = new THREE.Mesh(spotGeometry, spotMaterial);
    outward.set(x, y, z).normalize();
    spot.position.copy(outward).multiplyScalar(radius * 0.93);
    spot.scale.set(1, 1, 0.5);
    spot.quaternion.setFromUnitVectors(forward, outward);
    projectile.add(spot);
  }

  return projectile;
}

export interface ProjectileSpawn {
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
}

/**
 * A physics-driven coconut. Rapier owns its motion; nothing else may write to
 * the visual transform except the sync pass.
 */
export class DynamicProjectile {
  readonly object: THREE.Group;
  readonly body: RigidBody;
  readonly collider: Collider;

  constructor(rapier: RapierModule, world: World, spawn: ProjectileSpawn) {
    const config = PHYSICS_CONFIG.projectile;
    const material = MATERIAL_PRESETS.projectile;

    this.object = createCoconutModel(
      config.radius,
      new THREE.MeshStandardMaterial({ color: 0x7b4f2d, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0x3d2415, roughness: 0.85 }),
    );
    this.object.position.set(spawn.position.x, spawn.position.y, spawn.position.z);

    const bodyDescription = rapier.RigidBodyDesc.dynamic()
      .setTranslation(spawn.position.x, spawn.position.y, spawn.position.z)
      .setLinvel(spawn.velocity.x, spawn.velocity.y, spawn.velocity.z)
      .setLinearDamping(config.linearDamping)
      .setAngularDamping(config.angularDamping)
      .setCcdEnabled(config.ccd);
    this.body = world.createRigidBody(bodyDescription);

    this.collider = world.createCollider(
      rapier.ColliderDesc.ball(config.radius)
        .setDensity(material.density)
        .setFriction(material.friction)
        .setRestitution(material.restitution)
        .setCollisionGroups(COLLISION_GROUPS.projectile)
        .setActiveEvents(rapier.ActiveEvents.COLLISION_EVENTS),
      this.body,
    );
  }

  get mass(): number {
    return this.body.mass();
  }

  setVelocity(velocity: Vector): void {
    this.body.setLinvel(velocity, true);
  }

  /** Removes the body from the world and releases its visual resources. */
  dispose(world: World): void {
    world.removeRigidBody(this.body);
    this.object.removeFromParent();
    disposeObject3D(this.object);
  }
}
