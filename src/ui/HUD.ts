export interface HudState {
  level: string;
  shots: number;
  maxShots: number;
  score: number;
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

const SCORE_ICON = /* html */ `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 3 2.6 5.7 6.2.7-4.6 4.2 1.3 6.1-5.5-3.1-5.5 3.1 1.3-6.1L3.2 9.4l6.2-.7L12 3Z" fill="currentColor" />
  </svg>
`;

/** Minimal overlay HUD. Values can be updated once gameplay lands in M4. */
export class HUD {
  private readonly root: HTMLElement;
  private readonly shotsElement: HTMLElement;
  private readonly scoreElement: HTMLElement;

  constructor(container: HTMLElement, state: HudState) {
    this.root = document.createElement('header');
    this.root.className = 'hud';
    this.root.innerHTML = /* html */ `
      <div class="hud__brand">
        <div class="hud__logo">${LOGO_ICON}</div>
        <div class="hud__brand-text">
          <h1 class="hud__title">Monkey <span>Sling</span></h1>
          <p class="hud__level"><span class="hud__level-dot"></span>${state.level}</p>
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
          <span class="hud__stat-icon">${SCORE_ICON}</span>
          <span class="hud__stat-copy">
            <span class="hud__stat-label">Score</span>
            <strong class="hud__stat-value" data-hud="score"></strong>
          </span>
        </div>
      </div>
    `;

    container.append(this.root);

    const shots = this.root.querySelector<HTMLElement>('[data-hud="shots"]');
    const score = this.root.querySelector<HTMLElement>('[data-hud="score"]');
    if (!shots || !score) {
      throw new Error('HUD value elements were not created.');
    }

    this.shotsElement = shots;
    this.scoreElement = score;
    this.setShots(state.shots, state.maxShots);
    this.setScore(state.score);
  }

  setShots(shots: number, maxShots: number): void {
    this.shotsElement.innerHTML = `${shots} <em>/ ${maxShots}</em>`;
  }

  setScore(score: number): void {
    this.scoreElement.textContent = String(score);
  }

  dispose(): void {
    this.root.remove();
  }
}
