import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../../core/config/settings-data-source';
import { LOCALE_LOADER, LocaleLoader } from '../../../core/i18n/locale-loader';
import { LocaleService } from '../../../core/i18n/locale.service';
import { AppSettingsService } from '../../../core/config/app-settings.service';
import { HeaderComponent } from './header.component';

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    a11y: {
      primaryNavigation: 'Primary navigation',
      mobileNavigation: 'Site navigation',
      toggleNavigation: 'Toggle navigation menu',
      closeNavigation: 'Close navigation menu',
      mobileExplore: 'Explore',
      textSizeGroup: 'Text size',
      textSizeSmall: 'Smaller text',
      textSizeNormal: 'Default text size',
      textSizeLarge: 'Larger text',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      contactUs: 'Contact us',
      homeLink: 'Gurudwara home',
    },
    nav: {
      home: 'Home',
      services: 'Services',
      servicesOverview: 'Services overview',
      akhandPath: 'Akhand Path',
      sehajPath: 'Sehaj Path',
      sukhmaniSahib: 'Sukhmani Sahib',
      anandKaraj: 'Anand Karaj',
      antimArdas: 'Antim Ardas',
      programs: 'Programs',
      events: 'Events',
      gallery: 'Gallery',
      about: 'About',
      contact: 'Contact',
    },
  }),
};

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    window.localStorage.clear();
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({}),
    };

    TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LOCALE_LOADER, useValue: localeLoader },
      ],
    });

    await Promise.all([
      TestBed.inject(LocaleService).loadLocale('en'),
      TestBed.inject(AppSettingsService).loadSettings(),
    ]);
    fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('darkMode', false);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    window.localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('supports keyboard navigation and focus restoration for the desktop Services menu', fakeAsync(() => {
    const element: HTMLElement = fixture.nativeElement;
    const desktopNav = element.querySelector<HTMLElement>('.desktop-navigation')!;
    desktopNav.style.display = 'flex';
    const toggle = element.querySelector<HTMLButtonElement>('.nav-service-toggle')!;

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe('desktop-services-menu');

    toggle.click();
    fixture.detectChanges();

    const menu = element.querySelector<HTMLElement>('#desktop-services-menu')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(menu.getAttribute('role')).toBe('menu');

    toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    tick();
    const links = Array.from(menu.querySelectorAll<HTMLAnchorElement>('a'));
    expect(document.activeElement).toBe(links[0]);

    links[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(links[1]);

    links[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  }));

  it('traps focus in the mobile drawer including close and restores trigger focus', fakeAsync(() => {
    const element: HTMLElement = fixture.nativeElement;
    const mobileToggle = element.querySelector<HTMLButtonElement>('.mobile-menu-toggle')!;

    mobileToggle.click();
    fixture.detectChanges();
    tick();

    const dialog = element.querySelector<HTMLElement>('#mobile-navigation')!;
    const closeButton = dialog.querySelector<HTMLButtonElement>('.mobile-menu-heading button')!;
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-label')).toBe('Site navigation');
    expect(dialog.contains(closeButton)).toBe(true);
    expect(document.activeElement).toBe(closeButton);

    closeButton.click();
    fixture.detectChanges();
    tick();

    expect(element.querySelector('#mobile-navigation')).toBeNull();
    expect(document.activeElement).toBe(mobileToggle);
  }));

  it('closes the mobile drawer on Escape and restores focus', fakeAsync(() => {
    const element: HTMLElement = fixture.nativeElement;
    const mobileToggle = element.querySelector<HTMLButtonElement>('.mobile-menu-toggle')!;

    mobileToggle.click();
    fixture.detectChanges();
    tick();
    const dialog = element.querySelector<HTMLElement>('#mobile-navigation')!;
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    tick();

    expect(element.querySelector('#mobile-navigation')).toBeNull();
    expect(document.activeElement).toBe(mobileToggle);
  }));

  it('exposes localized accessible names and pressed states for theme and text-size controls', () => {
    const element: HTMLElement = fixture.nativeElement;
    const themeToggle = element.querySelector<HTMLButtonElement>(
      '.header-controls .theme-toggle'
    )!;
    expect(themeToggle.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(themeToggle.querySelector('span')?.getAttribute('aria-hidden')).toBe('true');

    fixture.componentRef.setInput('darkMode', true);
    fixture.detectChanges();
    expect(themeToggle.getAttribute('aria-label')).toBe('Switch to light theme');

    const sizeButtons: HTMLButtonElement[] = Array.from(
      element.querySelectorAll('.header-controls .text-size-control button')
    );
    expect(sizeButtons.map(button => button.getAttribute('aria-label'))).toEqual([
      'Smaller text',
      'Default text size',
      'Larger text',
    ]);
    expect(sizeButtons[1].getAttribute('aria-pressed')).toBe('true');
  });
});
