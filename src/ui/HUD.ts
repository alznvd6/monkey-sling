export interface HudState {
  level: string;
  shots: number;
  maxShots: number;
  score: number;
  targetsDefeated?: number;
  targetsTotal?: number;
}

const LOGO_ICON = /* html */ `
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M16 29V16" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
    <path d="M16 17 10.5 8.5M16 17l5.5-8.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    <path d="M10.5 8.5c1.8 3.6 9.2 3.6 11 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
  </svg>
`;

const SHOTS_ICON = /* html */ `
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 20c1.8-5.6 5-8.8 10-10.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.5 3" />
    <circle cx="16" cy="15.5" r="3.5" fill="currentColor" />
  </svg>
`;

const TARGETS_ICON = /* html */ `
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="7" cy="9" r="2.4" fill="currentColor" />
    <circle cx="17" cy="9" r="2.4" fill="currentColor" />
    <circle cx="12" cy="12.5" r="6" stroke="currentColor" stroke-width="2" />
    <circle cx="9.6" cy="11.4" r="1" fill="currentColor" />
    <circle cx="14.4" cy="11.4" r="1" fill="currentColor" />
    <path d="M9.4 15c1.5 1.3 3.7 1.3 5.2 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
  </svg>
`;

const SCORE_ICON = /* html */ `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 3 2.6 5.7 6.2.7-4.6 4.2 1.3 6.1-5.5-3.1-5.5 3.1 1.3-6.1L3.2 9.4l6.2-.7L12 3Z" fill="currentColor" />
  </svg>
`;

/** Minimal overlay HUD with live objective counts and a draw power meter. */
export class HUD {
  private readonly root: HTMLElement;
  private readonly levelElement: HTMLElement;
  private readonly shotsElement: HTMLElement;
  private readonly targetsElement: HTMLElement;
  private readonly scoreElement: HTMLElement;
  private readonly powerElement: HTMLElement;
  private readonly powerFill: HTMLElement;

  constructor(container: HTMLElement, state: HudState) {
    this.root = document.createElement('header');
    this.root.className = 'hud';
    this.root.innerHTML = /* html */ `
      <div class="hud__brand">
        <div class="hud__logo">${LOGO_ICON}</div>
        <div class="hud__brand-text">
          <h1 class="hud__title">Monkey <span>Sling</span></h1>
          <p class="hud__level"><span class="hud__level-dot"></span><span data-hud="level">${state.level}</span></p>
        </div>
      </div>
      <div class="hud__stats">
        <div class="hud__stat">
          <span class="hud__stat-icon">${SHOTS_ICON}</span>
          <span class="hud__stat-copy">
            <span class="hud__stat-label">Shots</span>
            <strong class="hud__stat-value" data-hud="shots"></strong>
          </span>
        </div>
        <span class="hud__divider" aria-hidden="true"></span>
        <div class="hud__stat">
          <span class="hud__stat-icon">${TARGETS_ICON}</span>
          <span class="hud__stat-copy">
            <span class="hud__stat-label">Targets</span>
            <strong class="hud__stat-value" data-hud="targets"></strong>
          </span>
        </div>
        <span class="hud__divider" aria-hidden="true"></span>
        <div class="hud__stat">
          <span class="hud__stat-icon">${SCORE_ICON}</span>
          <span class="hud__stat-copy">
            <span class="hud__stat-label">Score</span>
            <strong class="hud__stat-value" data-hud="score"></strong>
          </span>
        </div>
      </div>
    `;

    container.append(this.root);

    const power = document.createElement('div');
    power.className = 'power-meter';
    power.hidden = true;
    power.innerHTML = /* html */ `
      <span class="power-meter__label">Draw</span>
      <span class="power-meter__track">
        <span class="power-meter__fill" data-power-fill></span>
      </span>
    `;
    container.append(power);

    const level = this.root.querySelector<HTMLElement>('[data-hud="level"]');
    const shots = this.root.querySelector<HTMLElement>('[data-hud="shots"]');
    const targets = this.root.querySelector<HTMLElement>('[data-hud="targets"]');
    const score = this.root.querySelector<HTMLElement>('[data-hud="score"]');
    const powerFill = power.querySelector<HTMLElement>('[data-power-fill]');
    if (!level || !shots || !targets || !score || !powerFill) {
      throw new Error('HUD value elements were not created.');
    }

    this.levelElement = level;
    this.shotsElement = shots;
    this.targetsElement = targets;
    this.scoreElement = score;
    this.powerElement = power;
    this.powerFill = powerFill;

    this.setShots(state.shots, state.maxShots);
    this.setTargets(state.targetsDefeated ?? 0, state.targetsTotal ?? 0);
    this.setScore(state.score);
  }

  setLevel(name: string): void {
    this.levelElement.textContent = name;
  }

  setShots(shots: number, maxShots: number): void {
    this.shotsElement.innerHTML = `${shots} <em>/ ${maxShots}</em>`;
  }

  setTargets(defeated: number, total: number): void {
    this.targetsElement.innerHTML = `${defeated} <em>/ ${total}</em>`;
  }

  setScore(score: number): void {
    this.scoreElement.textContent = score.toLocaleString('en-US');
  }

  /** Shows the draw meter for 0..1, or hides it when passed null. */
  setPower(ratio: number | null): void {
    if (ratio === null) {
      this.powerElement.hidden = true;
      this.powerElement.dataset.value = '0';
      this.powerFill.style.transform = 'scaleX(0)';
      return;
    }
    const clamped = Math.min(1, Math.max(0, ratio));
    this.powerElement.hidden = false;
    this.powerElement.dataset.value = clamped.toFixed(3);
    this.powerFill.style.transform = `scaleX(${clamped})`;
  }

  dispose(): void {
    this.powerElement.remove();
    this.root.remove();
  }
}
