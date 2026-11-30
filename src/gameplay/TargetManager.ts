import type { Monkey } from '../entities/Monkey';

export interface MonkeyDefeatEvent {
  id: string;
  monkey: Monkey;
}

export type MonkeyDefeatListener = (event: MonkeyDefeatEvent) => void;

/**
 * Owns every monkey target in the current level and converts their physical
 * state into at-most-once defeat events. Identity is the stable level id, never
 * a visual object name. Rendering and the HUD read counts from here; the level
 * session reacts to defeat events.
 */
export class TargetManager {
  private readonly monkeys: Monkey[] = [];
  private defeatedCount = 0;
  private readonly listeners = new Set<MonkeyDefeatListener>();

  register(monkey: Monkey): void {
    this.monkeys.push(monkey);
  }

  get total(): number {
    return this.monkeys.length;
  }

  get defeated(): number {
    return this.defeatedCount;
  }

  get remaining(): number {
    return this.monkeys.length - this.defeatedCount;
  }

  get allDefeated(): boolean {
    return this.monkeys.length > 0 && this.defeatedCount === this.monkeys.length;
  }

  get list(): readonly Monkey[] {
    return this.monkeys;
  }

  getMonkey(id: string): Monkey | undefined {
    return this.monkeys.find((monkey) => monkey.id === id);
  }

  onDefeated(listener: MonkeyDefeatListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Polls every living monkey after a fixed physics step. */
  update(dt: number): void {
    for (const monkey of this.monkeys) {
      if (monkey.isDefeated) {
        continue;
      }
      if (monkey.update(dt)) {
        this.defeatedCount += 1;
        const event: MonkeyDefeatEvent = { id: monkey.id, monkey };
        for (const listener of this.listeners) {
          listener(event);
        }
      }
    }
  }
}
