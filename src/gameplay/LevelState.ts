/** Interaction phases for the slingshot, from idle to out of ammunition. */
export type InteractionState =
  | 'ready'
  | 'aiming'
  | 'launched'
  | 'reloading'
  | 'out-of-ammo';

/** Overall level lifecycle, independent of the per-draw interaction phase. */
export type LevelStatus =
  | 'loading'
  | 'ready'
  | 'playing'
  | 'resolving'
  | 'victory'
  | 'defeat';

/**
 * Tracks ammunition, the slingshot interaction phase, and the overall level
 * status. Pure state: it does not touch the scene or physics, so the controller
 * can drive interaction transitions while the session drives outcome
 * transitions, and the HUD reads a single source of truth.
 */
export class LevelState {
  readonly maxShots: number;
  private shots = 0;
  private phase: InteractionState = 'ready';
  private levelStatus: LevelStatus = 'loading';

  constructor(maxShots: number) {
    if (maxShots < 1) {
      throw new Error('LevelState requires at least one shot.');
    }
    this.maxShots = maxShots;
  }

  get state(): InteractionState {
    return this.phase;
  }

  get status(): LevelStatus {
    return this.levelStatus;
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
    const playable = this.levelStatus === 'ready' || this.levelStatus === 'playing';
    return playable && this.phase === 'ready' && this.hasAmmo;
  }

  setState(next: InteractionState): void {
    this.phase = next;
  }

  setStatus(next: LevelStatus): void {
    this.levelStatus = next;
  }

  /** True while the level is over and input must be refused. */
  get isFinished(): boolean {
    return this.levelStatus === 'victory' || this.levelStatus === 'defeat';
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
    this.levelStatus = 'loading';
  }
}
