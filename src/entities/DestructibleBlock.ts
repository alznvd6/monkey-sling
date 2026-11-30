import * as THREE from 'three';
import type { Collider, RigidBody, World } from '@dimforge/rapier3d';
import type { RapierModule } from '../physics/PhysicsWorld';
import { COLLISION_GROUPS } from '../physics/CollisionGroups';
import { MATERIAL_PRESETS } from '../physics/PhysicsConfig';
import type { LevelPieceKind } from '../world/createLevel';

export type BlockPhysicsRole = 'dynamic' | 'fixed' | 'none';

export interface BlockBodyOptions {
  object: THREE.Object3D;
  kind: LevelPieceKind;
  /** Visual box dimensions in metres, matching the rendered mesh. */
  size: readonly [number, number, number];
  dynamic: boolean;
}

export interface BlockBody {
  body: RigidBody;
  collider: Collider;
}

/**
 * Builds a cuboid body whose pose comes from the visual's current world
 * transform, so the authored level layout is the physical initial state.
 */
export function createBlockBody(
  rapier: RapierModule,
  world: World,
  options: BlockBodyOptions,
): BlockBody {
  const [sx, sy, sz] = options.size;
  const material = MATERIAL_PRESETS[options.kind];

  options.object.updateWorldMatrix(true, false);
  const position = options.object.getWorldPosition(new THREE.Vector3());
  const quaternion = options.object.getWorldQuaternion(new THREE.Quaternion());

  const bodyDescription = (options.dynamic
    ? rapier.RigidBodyDesc.dynamic()
    : rapier.RigidBodyDesc.fixed()
  )
    .setTranslation(position.x, position.y, position.z)
    .setRotation({ x: quaternion.x, y: quaternion.y, z: quaternion.z, w: quaternion.w });

  if (options.dynamic) {
    bodyDescription
      .setLinearDamping(0.01)
      .setAngularDamping(0.05)
      .setCanSleep(true);
  }

  const body = world.createRigidBody(bodyDescription);
  const collider = world.createCollider(
    rapier.ColliderDesc.cuboid(sx / 2, sy / 2, sz / 2)
      .setDensity(material.density)
      .setFriction(material.friction)
      .setRestitution(material.restitution)
      .setCollisionGroups(COLLISION_GROUPS.structure)
      .setActiveEvents(rapier.ActiveEvents.COLLISION_EVENTS),
    body,
  );

  return { body, collider };
}
