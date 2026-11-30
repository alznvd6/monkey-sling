export interface PhysicsTestHandlers {
  launch(): void;
  reset(): void;
}

/**
 * Development-only keyboard harness. T fires a test projectile from the
 * slingshot pouch and R restores the fort and clears test shots. This is a
 * temporary verification tool, not the M3 input architecture; it is only
 * instantiated in dev builds and never adds HUD controls.
 */
export class PhysicsTestLauncher {
  private readonly handlers: PhysicsTestHandlers;
  private attached = false;

  constructor(handlers: PhysicsTestHandlers) {
    this.handlers = handlers;
  }

  attach(): void {
    if (this.attached) {
      return;
    }
    window.addEventListener('keydown', this.onKeyDown);
    this.attached = true;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    this.attached = false;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }

    const key = event.key.toLowerCase();
    if (key === 't') {
      event.preventDefault();
      this.handlers.launch();
    } else if (key === 'r') {
      event.preventDefault();
      this.handlers.reset();
    }
  };
}
