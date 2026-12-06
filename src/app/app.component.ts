// src/app/app.component.ts
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, NavigationStart, Router, RouterOutlet } from '@angular/router';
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
        <!-- Previous page placeholder -->
        @if (isNavigating) {
          <div 
            class="absolute inset-0 z-10 pointer-events-none"
            aria-hidden="true"
            [class.animate-slide-out]="isNavigating">
            <div class="absolute inset-0 bg-gradient-to-r from-transparent via-slate-100/10 to-slate-100/20 dark:via-slate-900/10 dark:to-slate-900/20"></div>
          </div>
        }
        
        <!-- Current page content -->
        <div 
          class="relative"
          [class.animate-slide-in]="isNavigating">
          <router-outlet />
        </div>
      </main>
      <app-footer />

      <!-- Scroll to top button -->
      @if (showScrollTop) {
        <button
          (click)="scrollToTop()"
          class="scroll-to-top fixed bottom-6 right-6 p-3 rounded-full shadow-lg transition-transform duration-300"
          aria-label="Scroll to top"
          type="button">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            class="h-6 w-6" 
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
      }
    </div>
  `,
  styles: [`
    .animate-slide-out {
      animation: slideOut 300ms ease-in-out forwards;
    }
    
    .animate-slide-in {
      animation: slideIn 300ms ease-in-out forwards;
    }
    
    @keyframes slideOut {
      0% {
        transform: translateX(0);
        opacity: 1;
      }
      100% {
        transform: translateX(-20px);
        opacity: 0;
      }
    }
    
    @keyframes slideIn {
      0% {
        transform: translateX(20px);
        opacity: 0;
      }
      100% {
        transform: translateX(0);
        opacity: 1;
      }
    }

    :host {
      display: block;
      background-color: var(--bg-primary);
      color: var(--text-primary);
    }
  `]
})
export class AppComponent implements OnInit {
  // Inject dependencies using modern inject() function
  private router = inject(Router);
  private titleService = inject(Title);
  private analytics = inject(AnalyticsService);
  private themeService = inject(ThemeService);

  isNavigating = false;
  showScrollTop = false;
  readonly darkMode = this.themeService.darkMode;

  @HostListener('window:scroll')
  onWindowScroll() {
    this.showScrollTop = window.scrollY > 200;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Get the title of the current page.
   */
  ngOnInit() {
    // Handle navigation animations
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.isNavigating = true;
      }
      if (event instanceof NavigationEnd) {
        setTimeout(() => {
          this.isNavigating = false;
        }, 300); // Match the animation duration
      }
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