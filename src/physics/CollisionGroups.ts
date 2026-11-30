/**
 * Rapier collision groups pack 16 membership bits (high half) and 16 filter
 * bits (low half) into one integer. Two colliders interact only when each one's
 * membership is present in the other's filter.
 */
export const COLLISION_GROUP = {
  GROUND: 1 << 0,
  STRUCTURE: 1 << 1,
  PROJECTILE: 1 << 2,
  /** Reserved for future static environment props; nothing registers yet. */
  ENVIRONMENT: 1 << 3,
  /** Reserved for monkey targets added in a later milestone. */
  MONKEY: 1 << 4,
} as const;

export type CollisionGroupName = keyof typeof COLLISION_GROUP;

const ALL = 0xffff;

/** Builds the packed Rapier InteractionGroups value. */
export function interactionGroups(membership: number, filter: number): number {
  return ((membership & ALL) << 16) | (filter & ALL);
}

/**
 * Interaction matrix. Decorative scenery is intentionally absent from the
 * physics world, so ENVIRONMENT never appears in a filter today.
 *
 * ground      -> everything
 * structure   -> ground, other structure, projectiles, monkeys
 * projectile  -> ground, structure, monkeys (never scenery-only props)
 * monkey      -> ground, structure, projectiles, other monkeys
 */
export const COLLISION_GROUPS = {
  ground: interactionGroups(
    COLLISION_GROUP.GROUND,
    COLLISION_GROUP.STRUCTURE | COLLISION_GROUP.PROJECTILE | COLLISION_GROUP.MONKEY,
  ),
  structure: interactionGroups(
    COLLISION_GROUP.STRUCTURE,
    COLLISION_GROUP.GROUND | COLLISION_GROUP.STRUCTURE | COLLISION_GROUP.PROJECTILE | COLLISION_GROUP.MONKEY,
  ),
  projectile: interactionGroups(
    COLLISION_GROUP.PROJECTILE,
    COLLISION_GROUP.GROUND | COLLISION_GROUP.STRUCTURE | COLLISION_GROUP.MONKEY,
  ),
  monkey: interactionGroups(
    COLLISION_GROUP.MONKEY,
    COLLISION_GROUP.GROUND | COLLISION_GROUP.STRUCTURE | COLLISION_GROUP.PROJECTILE | COLLISION_GROUP.MONKEY,
  ),
} as const;

export type CollisionGroupKey = keyof typeof COLLISION_GROUPS;
