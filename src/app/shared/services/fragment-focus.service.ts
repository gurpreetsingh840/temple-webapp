import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FragmentFocusService {
  private temporaryTarget: HTMLElement | null = null;

  focus(fragment: string | null | undefined): void {
    if (!fragment || typeof document === 'undefined') {
      return;
    }

    this.cleanup();
    const element = document.getElementById(fragment);
    if (!element) {
      return;
    }

    if (!element.hasAttribute('tabindex')) {
      element.setAttribute('tabindex', '-1');
      element.dataset['fragmentFocus'] = 'true';
      this.temporaryTarget = element;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    element.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    element.focus({ preventScroll: true });
  }

  cleanup(): void {
    if (!this.temporaryTarget) {
      return;
    }

    if (this.temporaryTarget.dataset['fragmentFocus'] === 'true') {
      this.temporaryTarget.removeAttribute('tabindex');
      delete this.temporaryTarget.dataset['fragmentFocus'];
    }
    this.temporaryTarget = null;
  }
}
