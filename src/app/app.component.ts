// src/app/app.component.ts
import { AfterViewInit, Component, HostListener, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { TEMPLE_NAME } from './app.routes';
import { BannerComponent } from './shared/components/banner/banner.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { HeaderComponent } from './shared/components/header/header.component';
import { AnalyticsEvent } from './shared/enums/analytics-events.enum';
import { AnalyticsService } from './shared/services/analytics.service ';
import { ThemeService } from './shared/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, BannerComponent],
  template: `
    <div class="flex flex-col min-h-screen overflow-x-hidden">
      <a class="skip-link" href="#main-content">Skip to Main Content</a>
      <app-header [darkMode]="darkMode()" (toggleDarkMode)="toggleDarkMode()" />
      <app-banner />
      <main id="main-content" class="flex-grow relative" tabindex="-1">
        <div class="route-stage" [class.route-enter]="routeEntering()">
          <router-outlet />
        </div>
      </main>
      <app-footer />

      <button
        (click)="scrollToTop()"
        class="scroll-top"
        [class.is-visible]="showScrollTop() && !footerInView()"
        [style.--progress]="scrollProgress()"
        aria-label="Scroll to top"
        type="button">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 15l7-7 7 7"
          />
        </svg>
      </button>
    </div>
  `,
  styles: [`
    .route-enter {
      animation: route-enter 460ms var(--ease-out) both;
    }

    @keyframes route-enter {
      from {
        opacity: 0;
        translate: 0 14px;
      }
      to {
        opacity: 1;
        translate: 0 0;
      }
    }

    .scroll-top {
      --progress: 0;
      position: fixed;
      z-index: 35;
      right: 1.5rem;
      bottom: 1.5rem;
      display: grid;
      width: 3.5rem;
      height: 3.5rem;
      place-items: center;
      border: 0;
      border-radius: 50%;
      padding: 3px;
      background: conic-gradient(
        var(--accent-saffron-bright) calc(var(--progress) * 360deg),
        color-mix(in srgb, var(--border-color) 70%, transparent) 0
      );
      box-shadow: 0 14px 32px rgb(var(--shadow-color) / 0.22);
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      translate: 0 14px;
      transition: opacity 320ms var(--ease-out), translate 320ms var(--ease-out),
        box-shadow 240ms ease;
    }

    .scroll-top::before {
      position: absolute;
      inset: 3px;
      border-radius: 50%;
      background: var(--bg-surface);
      content: '';
    }

    .scroll-top svg {
      position: relative;
      color: var(--heading-color);
      transition: transform 240ms var(--ease-out);
    }

    .scroll-top:hover svg {
      transform: translateY(-2px);
    }

    .scroll-top.is-visible {
      opacity: 1;
      pointer-events: auto;
      translate: 0 0;
    }

    :host {
      display: block;
      background-color: var(--bg-primary);
      color: var(--text-primary);
    }
  `]
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  // Inject dependencies using modern inject() function
  private router = inject(Router);
  private titleService = inject(Title);
  private analytics = inject(AnalyticsService);
  private themeService = inject(ThemeService);

  readonly routeEntering = signal(false);
  readonly showScrollTop = signal(false);
  readonly scrollProgress = signal(0);
  readonly footerInView = signal(false);
  readonly darkMode = this.themeService.darkMode;
  private scrollFrame = 0;
  private footerObserver?: IntersectionObserver;

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (this.scrollFrame) {
      return;
    }

    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const scrollTop = window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      this.showScrollTop.set(scrollTop > 240);
      this.scrollProgress.set(scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0);
    });
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Get the title of the current page.
   */
  ngOnInit() {
    this.onWindowScroll();

    // Replay a soft page-enter transition after each navigation.
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.routeEntering.set(false);
      requestAnimationFrame(() => this.routeEntering.set(true));
      window.setTimeout(() => this.routeEntering.set(false), 520);
    });

    // Handle title updates
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const title = this.getTitle(this.router.routerState.root);
      const finalTitle = title ? `${title}` : TEMPLE_NAME;
      this.titleService.setTitle(finalTitle);
      this.analytics.trackPageView(event.urlAfterRedirects, title);
    });
  }

  ngAfterViewInit() {
    const footer = document.querySelector('.site-footer');

    if (!footer || typeof IntersectionObserver === 'undefined') {
      return;
    }

    // Keep the floating "back to top" control from covering footer content.
    this.footerObserver = new IntersectionObserver(
      ([entry]) => this.footerInView.set(entry.isIntersecting),
      { rootMargin: '0px 0px -15% 0px' }
    );
    this.footerObserver.observe(footer);
  }

  ngOnDestroy() {
    this.footerObserver?.disconnect();
  }

  /**
   * Get the title of the route.
   * @param route - The route to get the title from.
   */
  private getTitle(route: any): string | undefined {
    const data = route.snapshot.data;
    const children = route.children;

    if (data?.title) {
      return data.title;
    }

    for (const child of children) {
      const title = this.getTitle(child);
      if (title) return title;
    }

    return undefined;
  }

  /**
   * Toggle dark mode.
   */
  toggleDarkMode() {
    this.themeService.toggleTheme();
    this.analytics.trackEvent(AnalyticsEvent.THEME_CHANGE, {
      mode: this.darkMode() ? 'dark' : 'light',
      source: 'user_preference'
    });
  }
}