/** Interaction phases for the slingshot, from idle to out of ammunition. */
export type InteractionState =
  | 'ready'
  | 'aiming'
  | 'launched'
  | 'reloading'
  | 'out-of-ammo';

/**
 * Tracks ammunition and the current interaction phase. Pure state: it does not
 * touch the scene or physics, so the controller can drive transitions while the
 * HUD and other systems read from a single source of truth.
 */
export class LevelState {
  readonly maxShots: number;
  private shots = 0;
  private phase: InteractionState = 'ready';

  constructor(maxShots: number) {
    if (maxShots < 1) {
      throw new Error('LevelState requires at least one shot.');
    }
    this.maxShots = maxShots;
  }

  get state(): InteractionState {
    return this.phase;
  }

  get shotsUsed(): number {
    return this.shots;
  }

  get remaining(): number {
    return Math.max(0, this.maxShots - this.shots);
  }

  get hasAmmo(): boolean {
    return this.remaining > 0;
  }

  /** True when the player may begin a new draw. */
  get canAim(): boolean {
    return this.phase === 'ready' && this.hasAmmo;
  }

  setState(next: InteractionState): void {
    this.phase = next;
  }

  /**
   * Spends one shot. Returns false when empty so callers cannot fire for free.
   * Callers are responsible for the resulting phase transition.
   */
  consumeShot(): boolean {
    if (!this.hasAmmo) {
      return false;
    }
    this.shots += 1;
    return true;
  }

  reset(): void {
    this.shots = 0;
    this.phase = 'ready';
  }
}
