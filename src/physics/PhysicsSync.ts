import * as THREE from 'three';
import type { Collider, ColliderHandle, RigidBody, Rotation, Vector } from '@dimforge/rapier3d';

export type PhysicsLabel = 'ground' | 'wood' | 'stone' | 'crate' | 'projectile' | 'monkey';

export interface PhysicsEntityOptions {
  label: PhysicsLabel;
  body: RigidBody;
  collider: Collider;
  object?: THREE.Object3D | null;
  /** Dynamic bodies are moved by Rapier and pushed to the visual each frame. */
  dynamic: boolean;
  /**
   * Detach the visual from its authored parent and re-parent it under the
   * scene-level physics root while preserving its world transform. Rapier
   * poses are world-space, so the visual's local pose then equals its world
   * pose and no parent rotation can be applied twice.
   */
  attachObject?: boolean;
}

export interface PhysicsEntity {
  readonly label: PhysicsLabel;
  readonly body: RigidBody;
  readonly collider: Collider;
  readonly object: THREE.Object3D | null;
  readonly dynamic: boolean;
  initialPosition: THREE.Vector3 | null;
  initialQuaternion: THREE.Quaternion | null;
}

/**
 * Maps Rapier bodies to Three.js visuals. The physics root is a scene child
 * at identity, so a synced object's local transform is its world transform.
 */
export class PhysicsSync {
  readonly root = new THREE.Group();

  private readonly entities = new Map<ColliderHandle, PhysicsEntity>();
  private readonly dynamicEntities: PhysicsEntity[] = [];
  private readonly position: Vector = { x: 0, y: 0, z: 0 };
  private readonly rotation: Rotation = { x: 0, y: 0, z: 0, w: 1 };

  constructor() {
    this.root.name = 'physics-root';
  }

  register(options: PhysicsEntityOptions): PhysicsEntity {
    const { body, collider, object = null, dynamic, attachObject = false } = options;
    if (object && attachObject) {
      this.root.attach(object);
    }

    const entity: PhysicsEntity = {
      label: options.label,
      body,
      collider,
      object,
      dynamic,
      initialPosition: null,
      initialQuaternion: null,
    };

    if (dynamic && object) {
      const pose = body.translation();
      const orientation = body.rotation();
      entity.initialPosition = new THREE.Vector3(pose.x, pose.y, pose.z);
      entity.initialQuaternion = new THREE.Quaternion(
        orientation.x,
        orientation.y,
        orientation.z,
        orientation.w,
      );
      this.dynamicEntities.push(entity);
    }

    this.entities.set(collider.handle, entity);
    return entity;
  }

  getByCollider(handle: ColliderHandle): PhysicsEntity | null {
    return this.entities.get(handle) ?? null;
  }

  get dynamicCount(): number {
    return this.dynamicEntities.length;
  }

  get entityCount(): number {
    return this.entities.size;
  }

  /** Debug/testing view of every registered entity. */
  get all(): PhysicsEntity[] {
    return [...this.entities.values()];
  }

  /** Copies every dynamic body pose into its visual object. */
  sync(): void {
    for (const entity of this.dynamicEntities) {
      const object = entity.object;
      if (!object) {
        continue;
      }
      entity.body.translation(this.position);
      entity.body.rotation(this.rotation);
      object.position.set(this.position.x, this.position.y, this.position.z);
      object.quaternion.set(this.rotation.x, this.rotation.y, this.rotation.z, this.rotation.w);
    }
  }

  /**
   * True when every dynamic body is effectively at rest. Used to avoid
   * declaring defeat while the final projectile or a collapsing structure can
   * still be moving.
   */
  isQuiet(linearThreshold = 0.35, angularThreshold = 0.9): boolean {
    for (const entity of this.dynamicEntities) {
      const body = entity.body;
      if (body.isSleeping()) {
        continue;
      }
      const v = body.linvel();
      const w = body.angvel();
      if (Math.hypot(v.x, v.y, v.z) > linearThreshold) {
        return false;
      }
      if (Math.hypot(w.x, w.y, w.z) > angularThreshold) {
        return false;
      }
    }
    return true;
  }

  /** Returns every dynamic body to its registered pose and clears velocity. */
  reset(): void {
    const zero: Vector = { x: 0, y: 0, z: 0 };
    for (const entity of this.dynamicEntities) {
      if (!entity.initialPosition || !entity.initialQuaternion) {
        continue;
      }
      entity.body.setTranslation(entity.initialPosition, true);
      const q = entity.initialQuaternion;
      entity.body.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }, true);
      entity.body.setLinvel(zero, true);
      entity.body.setAngvel(zero, true);
    }
    this.sync();
  }

  /** Drops bookkeeping for an entity whose body is being removed. */
  unregister(entity: PhysicsEntity): void {
    this.entities.delete(entity.collider.handle);
    const index = this.dynamicEntities.indexOf(entity);
    if (index !== -1) {
      this.dynamicEntities.splice(index, 1);
    }
  }

  /**
   * Re-parents synced visuals under an owning object so a disposal pass over
   * that object's subtree reaches (and frees) them.
   */
  collectObjects(parent: THREE.Object3D): void {
    for (const entity of this.dynamicEntities) {
      if (entity.object && entity.object.parent === this.root) {
        parent.attach(entity.object);
      }
    }
  }

  dispose(): void {
    this.entities.clear();
    this.dynamicEntities.length = 0;
    this.root.clear();
  }
}
