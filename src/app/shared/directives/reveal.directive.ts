import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject, input } from '@angular/core';

/**
 * Reveals an element with a soft fade-and-rise once it enters the viewport.
 *
 * Usage:
 *   <section appReveal>...</section>
 *   <article appReveal [revealDelay]="index * 80">...</article>
 *
 * The motion is CSS-driven (opacity + `translate`) and automatically disabled for
 * users who prefer reduced motion.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);

  /** Delay in milliseconds before the reveal transition starts. */
  revealDelay = input<number>(0);

  /** How much of the element must be visible before revealing (0–1). */
  revealThreshold = input<number>(0.12);

  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    const element = this.host.nativeElement;
    element.classList.add('reveal');
    element.style.setProperty('--reveal-delay', `${Math.max(0, this.revealDelay())}ms`);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      element.classList.add('is-visible');
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            element.classList.add('is-visible');
            element.style.removeProperty('--reveal-delay');
            this.observer?.disconnect();
          }
        },
        {
          threshold: this.revealThreshold(),
          rootMargin: '0px 0px -7% 0px'
        }
      );

      this.observer.observe(element);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
