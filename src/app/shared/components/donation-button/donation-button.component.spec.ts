import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppSettings } from '../../models/app-settings.model';
import {
  SETTINGS_DATA_SOURCE,
  SettingsDataSource,
} from '../../../core/config/settings-data-source';
import { AppSettingsService } from '../../../core/config/app-settings.service';
import { LOCALE_LOADER, LocaleLoader } from '../../../core/i18n/locale-loader';
import { LocaleService } from '../../../core/i18n/locale.service';
import { AnalyticsService } from '../../services/analytics.service';
import { DonationButtonComponent } from './donation-button.component';

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    donation: {
      default: { title: 'Support Our Mission', description: 'Default description' },
      contact: { title: 'Make a Contribution', description: 'Contact description' },
      footer: { title: 'Support Us', description: 'Footer description' },
      contactMessage: 'Please contact our management team.',
      contactManagement: 'Contact Management',
      donateNow: 'Donate Now',
    },
    a11y: { opensInNewTab: '(opens in new tab)' },
  }),
};

describe('DonationButtonComponent', () => {
  let fixture: ComponentFixture<DonationButtonComponent>;
  let dataSource: SettingsDataSource;

  beforeEach(async () => {
    window.localStorage.clear();
    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({}),
    };

    TestBed.configureTestingModule({
      imports: [DonationButtonComponent],
      providers: [
        provideRouter([]),
        {
          provide: AnalyticsService,
          useValue: { trackEvent: jasmine.createSpy('trackEvent') },
        },
        { provide: LOCALE_LOADER, useValue: localeLoader },
        {
          provide: SETTINGS_DATA_SOURCE,
          useFactory: () => dataSource,
        },
      ],
    });

    await TestBed.inject(LocaleService).loadLocale('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('updates reactively when settings resolve after component creation', async () => {
    let resolveLoad: (value: Partial<AppSettings>) => void = () => undefined;
    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.returnValue(
        new Promise<Partial<AppSettings>>(resolve => {
          resolveLoad = resolve;
        })
      ),
    };

    fixture = TestBed.createComponent(DonationButtonComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('a[href^="http"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Contact Management');

    const settings = TestBed.inject(AppSettingsService);
    const loading = settings.loadSettings();

    resolveLoad({
      donation: { enabled: true, paypalLink: 'https://example.com/donate' },
    });
    await loading;
    await fixture.whenStable();
    fixture.detectChanges();

    const link: HTMLAnchorElement | null = fixture.nativeElement.querySelector(
      'a[href="https://example.com/donate"]'
    );
    expect(link).not.toBeNull();
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link?.textContent).toContain('Donate Now');
    expect(link?.textContent).toContain('(opens in new tab)');
    expect(link?.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('hides the contact link when rendered in the contact context', async () => {
    dataSource = {
      loadSettings: jasmine
        .createSpy('loadSettings')
        .and.resolveTo({ donation: { enabled: false, paypalLink: '' } }),
    };

    fixture = TestBed.createComponent(DonationButtonComponent);
    fixture.componentRef.setInput('context', 'contact');
    fixture.detectChanges();
    await TestBed.inject(AppSettingsService).loadSettings();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Make a Contribution');
    expect(fixture.nativeElement.textContent).not.toContain('Contact Management');
  });
});
