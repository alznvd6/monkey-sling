import type { LevelConfig } from '../world/createLevel';
import type { LevelState, LevelStatus } from './LevelState';
import type { TargetManager } from './TargetManager';
import type { ScoreKeeper } from './Scoring';
import { computeStars } from './Scoring';

export interface LevelResult {
  levelId: string;
  levelName: string;
  victory: boolean;
  score: number;
  stars: number;
  monkeysDefeated: number;
  monkeysTotal: number;
  shotsUsed: number;
  maxShots: number;
  remainingShots: number;
  unusedBonus: number;
}

export interface GameSessionContext {
  /** True while a launched projectile can still affect gameplay. */
  activeProjectiles: boolean;
  /** True when every dynamic body is effectively at rest. */
  worldQuiet: boolean;
}

export interface GameSessionOptions {
  levelState: LevelState;
  targets: TargetManager;
  scorer: ScoreKeeper;
  config: LevelConfig;
  onTargetsChanged?: (defeated: number, total: number) => void;
  onScoreChanged?: (score: number) => void;
  onStatusChanged?: (status: LevelStatus) => void;
  onVictory?: (result: LevelResult) => void;
  onDefeat?: (result: LevelResult) => void;
}

/**
 * Outcome controller. It polls monkey targets each fixed step, forwards scoring
 * events, and decides victory/defeat only once pending physics has resolved:
 * victory waits a short celebration delay after the last target falls, and
 * defeat waits until no projectile can still be flying and the structure has
 * stopped moving before it is declared.
 */
export class GameSession {
  private readonly levelState: LevelState;
  private readonly targets: TargetManager;
  private readonly scorer: ScoreKeeper;
  private readonly config: LevelConfig;
  private readonly options: GameSessionOptions;
  private readonly unsubscribeTargets: () => void;

  private victoryPending = false;
  private victoryTimer = 0;
  private resolveTimer = 0;
  private quietTimer = 0;
  private resolved = false;

  private readonly victorySettle: number;
  private readonly defeatSettle: number;
  private readonly maxResolveTime: number;

  constructor(options: GameSessionOptions) {
    this.options = options;
    this.levelState = options.levelState;
    this.targets = options.targets;
    this.scorer = options.scorer;
    this.config = options.config;

    this.victorySettle = Math.min(1.2, 0.45 + this.targets.total * 0.12);
    this.defeatSettle = 1.0;
    this.maxResolveTime = 7;

    this.unsubscribeTargets = this.targets.onDefeated(({ id }) => {
      if (this.scorer.awardMonkey(id)) {
        this.options.onScoreChanged?.(this.scorer.score);
      }
      this.options.onTargetsChanged?.(this.targets.defeated, this.targets.total);
    });
  }

  get status(): LevelStatus {
    return this.levelState.status;
  }

  /** Marks the level as loaded and ready for input. */
  markReady(): void {
    this.setStatus('ready');
  }

  /** Called by the slingshot after a shot is spent. */
  notifyShotFired(): void {
    if (this.resolved) {
      return;
    }
    if (this.levelState.remaining === 0) {
      this.enterResolving();
    } else if (this.levelState.status !== 'playing') {
      this.setStatus('playing');
    }
  }

  update(dt: number, context: GameSessionContext): void {
    const status = this.levelState.status;
    if (status === 'victory' || status === 'defeat' || status === 'loading') {
      return;
    }

    this.targets.update(dt);

    if (this.victoryPending) {
      // Hold the win until the last shot and any collapsing structure have
      // come to rest, with a hard cap so a never-sleeping body cannot block it.
      this.resolveTimer += dt;
      if (!context.activeProjectiles && context.worldQuiet) {
        this.victoryTimer -= dt;
      }
      if (this.victoryTimer <= 0 || this.resolveTimer >= this.maxResolveTime) {
        this.completeVictory();
      }
      return;
    }

    if (this.targets.allDefeated) {
      this.victoryPending = true;
      this.victoryTimer = this.victorySettle;
      this.resolveTimer = 0;
      this.setStatus('resolving');
      return;
    }

    if (this.levelState.remaining === 0) {
      if (this.levelState.status !== 'resolving') {
        this.enterResolving();
      }
      this.resolveTimer += dt;
      const settled = !context.activeProjectiles && context.worldQuiet;
      this.quietTimer = settled ? this.quietTimer + dt : 0;
      if (this.quietTimer >= this.defeatSettle || this.resolveTimer >= this.maxResolveTime) {
        this.completeDefeat();
      }
    }
  }

  dispose(): void {
    this.unsubscribeTargets();
  }

  private enterResolving(): void {
    this.resolveTimer = 0;
    this.quietTimer = 0;
    this.setStatus('resolving');
  }

  private completeVictory(): void {
    if (this.resolved) {
      return;
    }
    this.resolved = true;
    const remainingShots = this.levelState.remaining;
    const score = this.scorer.finalize(remainingShots);
    this.setStatus('victory');
    this.options.onScoreChanged?.(score);
    this.options.onVictory?.(
      this.buildResult(true, score, computeStars(score, this.config.scoring.stars), remainingShots),
    );
  }

  private completeDefeat(): void {
    if (this.resolved) {
      return;
    }
    this.resolved = true;
    this.setStatus('defeat');
    this.options.onDefeat?.(this.buildResult(false, this.scorer.score, 0, this.levelState.remaining));
  }

  private setStatus(next: LevelStatus): void {
    if (this.levelState.status === next) {
      return;
    }
    this.levelState.setStatus(next);
    this.options.onStatusChanged?.(next);
  }

  private buildResult(
    victory: boolean,
    score: number,
    stars: number,
    remainingShots: number,
  ): LevelResult {
    return {
      levelId: this.config.id,
      levelName: this.config.name,
      victory,
      score,
      stars,
      monkeysDefeated: this.targets.defeated,
      monkeysTotal: this.targets.total,
      shotsUsed: this.levelState.shotsUsed,
      maxShots: this.levelState.maxShots,
      remainingShots,
      unusedBonus: victory ? remainingShots * this.config.scoring.unusedShotBonus : 0,
    };
  }
}
