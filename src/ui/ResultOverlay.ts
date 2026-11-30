import type { LevelResult } from '../gameplay/GameSession';

export interface ResultOverlayHandlers {
  onNext(): void;
  onReplay(): void;
}

const STAR_SVG = /* html */ `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.5 1.4 6.5L12 17.1 5.9 20.9l1.5-6.5L2.5 9.4l6.6-.8L12 2.5Z" />
  </svg>
`;

/**
 * Full-screen victory/defeat result card. Buttons are disabled while a
 * transition is pending so repeated clicks cannot reload a level twice.
 */
export class ResultOverlay {
  private readonly root: HTMLElement;
  private readonly card: HTMLElement;
  private readonly kicker: HTMLElement;
  private readonly title: HTMLElement;
  private readonly starsRow: HTMLElement;
  private readonly starEls: HTMLElement[] = [];
  private readonly scoreEl: HTMLElement;
  private readonly targetsEl: HTMLElement;
  private readonly shotsEl: HTMLElement;
  private readonly replayButton: HTMLButtonElement;
  private readonly nextButton: HTMLButtonElement;
  private readonly handlers: ResultOverlayHandlers;
  private busy = false;

  constructor(container: HTMLElement, handlers: ResultOverlayHandlers) {
    this.handlers = handlers;

    this.root = document.createElement('div');
    this.root.className = 'result-overlay';
    this.root.hidden = true;

    this.card = document.createElement('div');
    this.card.className = 'result-card';

    this.starsRow = document.createElement('div');
    this.starsRow.className = 'result-stars';
    for (let i = 0; i < 3; i += 1) {
      const star = document.createElement('span');
      star.className = 'result-star';
      star.innerHTML = STAR_SVG;
      this.starEls.push(star);
      this.starsRow.append(star);
    }

    this.kicker = document.createElement('p');
    this.kicker.className = 'result-kicker';

    this.title = document.createElement('h2');
    this.title.className = 'result-title';

    const scoreBox = this.makeStat('Score', this.scoreEl = document.createElement('strong'));
    const targetsBox = this.makeStat('Targets', this.targetsEl = document.createElement('strong'));
    const shotsBox = this.makeStat('Shots left', this.shotsEl = document.createElement('strong'));
    const meta = document.createElement('div');
    meta.className = 'result-meta';
    meta.append(targetsBox, shotsBox);

    const actions = document.createElement('div');
    actions.className = 'result-actions';

    this.replayButton = document.createElement('button');
    this.replayButton.type = 'button';
    this.replayButton.className = 'result-button';
    this.replayButton.dataset.action = 'replay';

    this.nextButton = document.createElement('button');
    this.nextButton.type = 'button';
    this.nextButton.className = 'result-button result-button--primary';
    this.nextButton.dataset.action = 'next';

    actions.append(this.replayButton, this.nextButton);

    this.card.append(this.starsRow, this.kicker, this.title, scoreBox, meta, actions);
    this.root.append(this.card);
    container.append(this.root);

    this.root.addEventListener('click', this.handleClick);
  }

  get isVisible(): boolean {
    return !this.root.hidden;
  }

  showVictory(
    result: LevelResult,
    options: { hasNext: boolean; isFinal: boolean },
  ): void {
    this.busy = false;
    this.card.dataset.variant = 'victory';
    this.root.classList.remove('result-overlay--defeat');
    this.starsRow.hidden = false;
    this.setStars(result.stars);
    this.kicker.textContent = options.isFinal ? 'All Levels Complete' : 'Level Complete';
    this.title.textContent = options.isFinal ? 'You cleared every fort!' : result.levelName;
    this.fillStats(result);

    this.replayButton.textContent = options.isFinal ? 'Play Again' : 'Replay';
    this.nextButton.hidden = !options.hasNext || options.isFinal;
    this.nextButton.textContent = 'Next Level';
    this.nextButton.disabled = false;
    this.replayButton.disabled = false;

    this.show();
  }

  showDefeat(result: LevelResult): void {
    this.busy = false;
    this.card.dataset.variant = 'defeat';
    this.root.classList.add('result-overlay--defeat');
    this.starsRow.hidden = true;
    this.setStars(0);
    this.kicker.textContent = 'Level Failed';
    this.title.textContent = result.levelName;
    this.fillStats(result);

    this.replayButton.textContent = 'Retry';
    this.nextButton.hidden = true;
    this.nextButton.disabled = false;
    this.replayButton.disabled = false;

    this.show();
  }

  hide(): void {
    this.root.classList.remove('is-visible');
    this.root.hidden = true;
    this.card.dataset.variant = '';
  }

  dispose(): void {
    this.root.removeEventListener('click', this.handleClick);
    this.root.remove();
  }

  private fillStats(result: LevelResult): void {
    this.scoreEl.textContent = result.score.toLocaleString('en-US');
    this.targetsEl.textContent = `${result.monkeysDefeated} / ${result.monkeysTotal}`;
    this.shotsEl.textContent = String(result.remainingShots);
  }

  private setStars(count: number): void {
    this.starEls.forEach((star, index) => {
      star.classList.toggle('is-earned', index < count);
    });
  }

  private show(): void {
    this.root.hidden = false;
    // Force a reflow so the enter animation always replays.
    void this.root.offsetWidth;
    this.root.classList.add('is-visible');
  }

  private makeStat(label: string, valueEl: HTMLElement): HTMLElement {
    const box = document.createElement('div');
    box.className = 'result-stat';
    const labelEl = document.createElement('span');
    labelEl.textContent = label;
    valueEl.className = 'result-stat-value';
    box.append(labelEl, valueEl);
    return box;
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element) || this.busy) {
      return;
    }
    const button = target.closest<HTMLButtonElement>('.result-button');
    if (!button || button.disabled) {
      return;
    }
    const action = button.dataset.action;
    if (action === 'next') {
      this.busy = true;
      this.nextButton.disabled = true;
      this.replayButton.disabled = true;
      this.handlers.onNext();
    } else if (action === 'replay') {
      this.busy = true;
      this.nextButton.disabled = true;
      this.replayButton.disabled = true;
      this.handlers.onReplay();
    }
  };
}
