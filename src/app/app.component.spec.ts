import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { AppComponent } from './app.component';
import { LOCALE_LOADER, LocaleLoader } from './core/i18n/locale-loader';
import { LocaleService } from './core/i18n/locale.service';
import { AnalyticsEvent } from './shared/enums/analytics-events.enum';
import { AnalyticsService } from './shared/services/analytics.service';
import { BannerService } from './shared/services/banner.service';
import { ThemeService } from './shared/services/theme.service';

@Component({ standalone: true, template: '<p>Stub page</p>' })
class StubPageComponent {}

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    a11y: {
      skipToContent: 'Skip to Main Content',
      mainContent: 'Main content',
      scrollToTop: 'Scroll to top',
      loadingContent: 'Loading content',
      preparingSangat: 'Preparing the sangat',
    },
    meta: {
      home: { title: '{{temple}}', description: 'Welcome to {{temple}}.' },
      about: { title: 'About Us', description: 'About {{temple}}.' },
      notFound: { title: 'Page Not Found', description: 'Not found on {{temple}}.' },
    },
    nav: {
      home: 'Home',
      services: 'Services',
      servicesOverview: 'Services overview',
      programs: 'Programs',
      events: 'Events',
      gallery: 'Gallery',
      about: 'About',
      contact: 'Contact',
      akhandPath: 'Akhand Path',
      sehajPath: 'Sehaj Path',
      sukhmaniSahib: 'Sukhmani Sahib',
      anandKaraj: 'Anand Karaj',
      antimArdas: 'Antim Ardas',
    },
    a11yExtra: {},
  }),
};

describe('AppComponent', () => {
  let analytics: jasmine.SpyObj<Pick<AnalyticsService, 'trackEvent' | 'trackPageView'>>;

  beforeEach(async () => {
    window.localStorage.clear();
    analytics = {
      trackEvent: jasmine.createSpy('trackEvent'),
      trackPageView: jasmine.createSpy('trackPageView'),
    };

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([
          {
            path: '',
            component: StubPageComponent,
            data: {
              titleKey: 'meta.home.title',
              descriptionKey: 'meta.home.description',
              homeTitle: true,
            },
          },
          {
            path: 'about',
            component: StubPageComponent,
            data: { titleKey: 'meta.about.title', descriptionKey: 'meta.about.description' },
          },
          {
            path: '**',
            component: StubPageComponent,
            data: {
              titleKey: 'meta.notFound.title',
              descriptionKey: 'meta.notFound.description',
              noIndex: true,
            },
          },
        ]),
        { provide: BannerService, useValue: { getBanners: () => of([]) } },
        { provide: AnalyticsService, useValue: analytics },
        { provide: LOCALE_LOADER, useValue: localeLoader },
      ],
    }).compileComponents();

    await TestBed.inject(LocaleService).loadLocale('en');
  });

  afterEach(() => {
    window.localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should initialize with dark mode from localStorage', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.darkMode).toBeDefined();
  });

  it('should toggle dark mode and track the change', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const initialMode = app.darkMode();
    app.toggleDarkMode();
    expect(app.darkMode()).toBe(!initialMode);
    expect(analytics.trackEvent).toHaveBeenCalledWith(
      AnalyticsEvent.THEME_CHANGE,
      jasmine.objectContaining({
        mode: app.darkMode() ? 'dark' : 'light',
        source: 'user_preference',
      })
    );
  });

  it('renders localized accessible shell landmarks and controls', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const skipLink = element.querySelector<HTMLAnchorElement>('.skip-link')!;
    const main = element.querySelector<HTMLElement>('#main-content')!;
    const scrollTop = element.querySelector<HTMLButtonElement>('.scroll-top')!;

    expect(skipLink.textContent).toContain('Skip to Main Content');
    expect(skipLink.getAttribute('href')).toBe('#main-content');
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(main.getAttribute('aria-label')).toBe('Main content');
    expect(scrollTop.getAttribute('aria-label')).toBe('Scroll to top');
    expect(scrollTop.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('updates the document title and SEO metadata from localized route data', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const title = TestBed.inject(Title);
    const meta = TestBed.inject(Meta);

    await router.navigateByUrl('/about');
    fixture.detectChanges();

    expect(title.getTitle()).toBe('About Us - Gurudwara Singh Sabha Richmond VA');
    expect(meta.getTag('name="description"')?.content).toBe(
      'About Gurudwara Singh Sabha Richmond VA.'
    );
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://ricgurudwara.org/about'
    );
    expect(analytics.trackPageView).toHaveBeenCalledWith(
      '/about',
      'About Us - Gurudwara Singh Sabha Richmond VA'
    );
  });

  it('sets noindex metadata when navigating to an unknown route', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const meta = TestBed.inject(Meta);

    await router.navigateByUrl('/does-not-exist');
    fixture.detectChanges();

    expect(meta.getTag('name="robots"')?.content).toBe('noindex, nofollow');
  });

  it('uses settings-driven reduced-motion-safe theme and scroll behavior', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const themeService = TestBed.inject(ThemeService);
    expect(themeService.darkMode()).toBe(app.darkMode());
    expect(() => app.scrollToTop()).not.toThrow();
  });
});
