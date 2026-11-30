import type { LevelScoring, LevelStarThresholds } from '../world/createLevel';

/**
 * Scoring formula: score = defeatedMonkeys × pointsPerMonkey
 *                   + unusedShots × unusedShotBonus (victory only).
 *
 * Stars come from level-specific final-score thresholds, so performance
 * (efficiency with ammunition) decides the rating, not merely winning. The
 * final score is only fully known on victory because the unused-shot bonus is
 * awarded there; on defeat the score is the earned monkey points only.
 */
export function computeStars(score: number, thresholds: LevelStarThresholds): number {
  if (score >= thresholds.three) {
    return 3;
  }
  if (score >= thresholds.two) {
    return 2;
  }
  if (score >= thresholds.one) {
    return 1;
  }
  return 0;
}

/**
 * Tracks a single level's score. Monkey points are awarded once per target id,
 * and the unused-shot bonus is finalised once on victory, so repeated UI events
 * or duplicate collision callbacks can never double-count.
 */
export class ScoreKeeper {
  private readonly config: LevelScoring;
  private readonly awarded = new Set<string>();
  private monkeyScore = 0;
  private bonus = 0;
  private finalized = false;

  constructor(config: LevelScoring) {
    this.config = config;
  }

  get score(): number {
    return this.monkeyScore + this.bonus;
  }

  get isFinalized(): boolean {
    return this.finalized;
  }

  /** Awards points for a monkey exactly once. Returns true when newly awarded. */
  awardMonkey(id: string): boolean {
    if (this.awarded.has(id)) {
      return false;
    }
    this.awarded.add(id);
    this.monkeyScore += this.config.pointsPerMonkey;
    return true;
  }

  /** Adds the unused-ammunition bonus once and returns the final score. */
  finalize(remainingShots: number): number {
    if (!this.finalized) {
      this.bonus = Math.max(0, remainingShots) * this.config.unusedShotBonus;
      this.finalized = true;
    }
    return this.score;
  }

  stars(): number {
    return computeStars(this.score, this.config.stars);
  }
}
