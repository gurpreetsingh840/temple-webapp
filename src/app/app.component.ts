// src/app/app.component.ts
import {
  AfterViewInit,
  Component,
  DestroyRef,
  HostListener,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { AppSettingsService } from './core/config/app-settings.service';
import { LocaleService } from './core/i18n/locale.service';
import { BannerComponent } from './shared/components/banner/banner.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { HeaderComponent } from './shared/components/header/header.component';
import { AnalyticsEvent } from './shared/enums/analytics-events.enum';
import { TranslatePipe } from './shared/pipes/translate.pipe';
import { AnalyticsService } from './shared/services/analytics.service';
import { ThemeService } from './shared/services/theme.service';

interface RouteTitleInfo {
  titleKey?: string;
  homeTitle: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, BannerComponent, TranslatePipe],
  template: `
    <div class="flex flex-col min-h-screen overflow-x-hidden">
      <a class="skip-link" href="#main-content">{{ 'a11y.skipToContent' | translate }}</a>
      <app-header [darkMode]="darkMode()" (toggleDarkMode)="toggleDarkMode()" />
      <app-banner />
      <main
        id="main-content"
        class="flex-grow relative"
        tabindex="-1"
        [attr.aria-label]="'a11y.mainContent' | translate">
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
        [attr.aria-label]="'a11y.scrollToTop' | translate"
        type="button">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
          focusable="false">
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
  styles: [
    `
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
        box-shadow: var(--shadow-lift);
        cursor: pointer;
        opacity: 0;
        pointer-events: none;
        translate: 0 14px;
        transition:
          opacity 320ms var(--ease-out),
          translate 320ms var(--ease-out),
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

      @media (prefers-reduced-motion: reduce) {
        .route-enter {
          animation: none;
        }

        .scroll-top,
        .scroll-top svg {
          transition: none;
        }
      }
    `,
  ],
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly titleService = inject(Title);
  private readonly analytics = inject(AnalyticsService);
  private readonly themeService = inject(ThemeService);
  private readonly locale = inject(LocaleService);
  private readonly settings = inject(AppSettingsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly routeEntering = signal(false);
  readonly showScrollTop = signal(false);
  readonly scrollProgress = signal(0);
  readonly footerInView = signal(false);
  readonly darkMode = this.themeService.darkMode;
  private scrollFrame = 0;
  private routeEnterTimer: number | null = null;
  private footerObserver?: IntersectionObserver;

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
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

  scrollToTop(): void {
    const behavior = this.prefersReducedMotion() ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  }

  ngOnInit(): void {
    this.onWindowScroll();

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(event => {
        this.replayRouteTransition();
        this.updateDocumentTitle(event.urlAfterRedirects);
      });
  }

  ngAfterViewInit(): void {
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

  ngOnDestroy(): void {
    this.footerObserver?.disconnect();
    if (this.routeEnterTimer !== null) {
      window.clearTimeout(this.routeEnterTimer);
    }
    if (this.scrollFrame) {
      cancelAnimationFrame(this.scrollFrame);
    }
  }

  toggleDarkMode(): void {
    this.themeService.toggleTheme();
    this.analytics.trackEvent(AnalyticsEvent.THEME_CHANGE, {
      mode: this.darkMode() ? 'dark' : 'light',
      source: 'user_preference',
    });
  }

  private replayRouteTransition(): void {
    if (this.prefersReducedMotion()) {
      this.routeEntering.set(false);
      return;
    }

    if (this.routeEnterTimer !== null) {
      window.clearTimeout(this.routeEnterTimer);
    }

    this.routeEntering.set(false);
    requestAnimationFrame(() => this.routeEntering.set(true));
    this.routeEnterTimer = window.setTimeout(() => {
      this.routeEntering.set(false);
      this.routeEnterTimer = null;
    }, 520);
  }

  private updateDocumentTitle(url: string): void {
    const info = this.resolveTitleInfo(this.router.routerState.root.snapshot);
    const temple = this.settings.temple().name;
    const resolved = info.titleKey
      ? this.locale.instant(info.titleKey, { temple })
      : temple;
    const finalTitle = info.homeTitle || !info.titleKey ? resolved : `${resolved} - ${temple}`;

    this.titleService.setTitle(finalTitle);
    this.analytics.trackPageView(url, finalTitle);
  }

  private resolveTitleInfo(route: ActivatedRouteSnapshot): RouteTitleInfo {
    let info: RouteTitleInfo = { homeTitle: false };

    for (const child of route.children) {
      const data = child.data;
      if (typeof data['titleKey'] === 'string') {
        info = {
          titleKey: data['titleKey'],
          homeTitle: data['homeTitle'] === true,
        };
      } else {
        const childInfo = this.resolveTitleInfo(child);
        if (childInfo.titleKey) {
          info = childInfo;
        }
      }
    }

    return info;
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
