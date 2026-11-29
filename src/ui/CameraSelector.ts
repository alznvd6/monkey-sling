import { CAMERA_MODE_LABELS, DEFAULT_CAMERA_MODE } from '../camera/cameraPresets';
import type { CameraMode } from '../camera/cameraPresets';

const CAMERA_ICONS: Record<CameraMode, string> = {
  side: /* html */ `
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.2" y="4" width="15.6" height="12" rx="2" stroke="currentColor" stroke-width="1.7" />
      <path d="M2.2 13.2h15.6" stroke="currentColor" stroke-width="1.7" />
      <circle cx="7" cy="9" r="1.5" fill="currentColor" />
    </svg>
  `,
  isometric: /* html */ `
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m10 2.5 6.5 3.6v7.8L10 17.5l-6.5-3.6V6.1L10 2.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M3.7 6.2 10 9.8l6.3-3.6M10 9.8v7.5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
    </svg>
  `,
  orbit: /* html */ `
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M16.5 8.2A7 7 0 1 0 17 12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
      <path d="M17 4.2v4.4h-4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="10" cy="10" r="2" fill="currentColor" />
    </svg>
  `,
  pov: /* html */ `
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M1.9 10S5 4.6 10 4.6 18.1 10 18.1 10 15 15.4 10 15.4 1.9 10 1.9 10Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
      <circle cx="10" cy="10" r="2.5" fill="currentColor" />
    </svg>
  `,
};

const MODES = Object.keys(CAMERA_MODE_LABELS) as CameraMode[];

/** Bottom-centre view switcher. Owns its active state and DOM listeners. */
export class CameraSelector {
  private readonly root: HTMLElement;
  private readonly buttons = new Map<CameraMode, HTMLButtonElement>();
  private readonly onSelect: (mode: CameraMode) => void;

  constructor(
    container: HTMLElement,
    onSelect: (mode: CameraMode) => void,
    initialMode: CameraMode = DEFAULT_CAMERA_MODE,
  ) {
    this.onSelect = onSelect;
    this.root = document.createElement('nav');
    this.root.className = 'camera-selector';
    this.root.setAttribute('aria-label', 'Camera view');

    const buttons = MODES.map(
      (mode) => /* html */ `
        <button
          type="button"
          class="camera-selector__button"
          data-camera-mode="${mode}"
          aria-pressed="false"
        >
          ${CAMERA_ICONS[mode]}
          <span>${CAMERA_MODE_LABELS[mode]}</span>
        </button>
      `,
    ).join('');

    this.root.innerHTML = /* html */ `
      <span class="camera-selector__label">Camera</span>
      <div class="camera-selector__buttons">${buttons}</div>
    `;

    container.append(this.root);

    this.root
      .querySelectorAll<HTMLButtonElement>('[data-camera-mode]')
      .forEach((button) => {
        const mode = button.dataset.cameraMode as CameraMode | undefined;
        if (mode) {
          this.buttons.set(mode, button);
        }
      });

    this.root.addEventListener('click', this.handleClick);
    this.setActive(initialMode);
  }

  setActive(mode: CameraMode): void {
    for (const [buttonMode, button] of this.buttons) {
      const isActive = buttonMode === mode;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
  }

  dispose(): void {
    this.root.removeEventListener('click', this.handleClick);
    this.root.remove();
    this.buttons.clear();
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const button = target.closest<HTMLButtonElement>('[data-camera-mode]');
    if (!button) {
      return;
    }

    const mode = button.dataset.cameraMode as CameraMode | undefined;
    if (!mode) {
      return;
    }

    this.setActive(mode);
    this.onSelect(mode);
  };
}
