import { TestBed } from '@angular/core/testing';
import { AppSettings, DEFAULT_APP_SETTINGS } from '../../core/models/app-settings.model';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from './settings-data-source';
import { AppSettingsService } from './app-settings.service';

describe('AppSettingsService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('merges a partial payload with typed defaults', async () => {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        temple: {
          name: 'Configured Gurudwara',
          shortName: 'Configured',
          locationSubtitle: 'Richmond, Virginia',
          logoPath: 'assets/khanda.svg',
        },
        donation: { enabled: true, paypalLink: 'https://example.com/donate' },
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SETTINGS_DATA_SOURCE, useValue: dataSource }],
    });

    const service = TestBed.inject(AppSettingsService);
    expect(service.settings.temple.name).toBe(DEFAULT_APP_SETTINGS.temple.name);

    await service.loadSettings();

    expect(service.loaded()).toBe(true);
    expect(service.loadError()).toBeNull();
    expect(service.temple().name).toBe('Configured Gurudwara');
    expect(service.donation().enabled).toBe(true);
    expect(service.donation().paypalLink).toBe('https://example.com/donate');
    expect(service.banners.cacheTimeoutSeconds).toBe(
      DEFAULT_APP_SETTINGS.banners.cacheTimeoutSeconds
    );
    expect(service.schedules().weeklyRhythm.length).toBeGreaterThan(0);
    expect(service.features().contactInquiryForm).toBe(false);
  });

  it('enables the contact inquiry form when overridden in features settings', async () => {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        features: { contactInquiryForm: true },
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SETTINGS_DATA_SOURCE, useValue: dataSource }],
    });

    const service = TestBed.inject(AppSettingsService);
    await service.loadSettings();

    expect(service.features().contactInquiryForm).toBe(true);
    expect(service.features().donations).toBe(true);
  });

  it('deduplicates concurrent loadSettings calls', async () => {
    let resolveLoad: (value: Partial<AppSettings>) => void = () => undefined;
    const loadSpy = jasmine.createSpy('loadSettings').and.returnValue(
      new Promise<Partial<AppSettings>>(resolve => {
        resolveLoad = resolve;
      })
    );

    TestBed.configureTestingModule({
      providers: [
        {
          provide: SETTINGS_DATA_SOURCE,
          useValue: { loadSettings: loadSpy } satisfies SettingsDataSource,
        },
      ],
    });

    const service = TestBed.inject(AppSettingsService);
    const first = service.loadSettings();
    const second = service.loadSettings();

    expect(loadSpy).toHaveBeenCalledTimes(1);

    resolveLoad({ donation: { enabled: true, paypalLink: 'https://example.com' } });
    await Promise.all([first, second]);

    expect(service.donation().enabled).toBe(true);
    expect(service.loaded()).toBe(true);
  });

  it('falls back to defaults and records the error when loading fails', async () => {
    const error = new Error('offline');
    const consoleSpy = spyOn(console, 'error');

    TestBed.configureTestingModule({
      providers: [
        {
          provide: SETTINGS_DATA_SOURCE,
          useValue: {
            loadSettings: jasmine.createSpy('loadSettings').and.rejectWith(error),
          } satisfies SettingsDataSource,
        },
      ],
    });

    const service = TestBed.inject(AppSettingsService);
    await service.loadSettings();

    expect(service.loaded()).toBe(true);
    expect(service.loadError()).toBe(error);
    expect(service.settings.contact.phone).toBe(DEFAULT_APP_SETTINGS.contact.phone);
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('uses a custom injected settings data source', async () => {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        socialLinks: { github: 'https://github.com/example/temple' },
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SETTINGS_DATA_SOURCE, useValue: dataSource }],
    });

    const service = TestBed.inject(AppSettingsService);
    await service.loadSettings();

    expect(dataSource.loadSettings).toHaveBeenCalledTimes(1);
    expect(service.socialLinks()['github']).toBe('https://github.com/example/temple');
    expect(service.get('socialLinks')['github']).toBe('https://github.com/example/temple');
  });

  it('merges expanded volunteer, gallery, and Gurmat Music schedule settings', async () => {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        volunteer: { name: 'Harpreet Singh', email: 'seva@example.org' },
        gallery: { dataUrl: '/assets/data/community-gallery.json' },
        schedules: {
          gurmatMusic: [
            { id: 'music-class', label: 'Gurmat Music', time: 'Sundays · 4 PM' },
          ],
        },
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SETTINGS_DATA_SOURCE, useValue: dataSource }],
    });

    const service = TestBed.inject(AppSettingsService);
    await service.loadSettings();

    expect(service.volunteer()).toEqual({
      name: 'Harpreet Singh',
      email: 'seva@example.org',
    });
    expect(service.gallery().dataUrl).toBe('/assets/data/community-gallery.json');
    expect(service.schedules().gurmatMusic).toEqual([
      { id: 'music-class', label: 'Gurmat Music', time: 'Sundays · 4 PM' },
    ]);
    expect(service.schedules().weeklyRhythm.length).toBeGreaterThan(0);
    expect(service.schedules().sundayDeewan.length).toBeGreaterThan(0);
    expect(service.schedules().khalsaSchool.length).toBeGreaterThan(0);
  });

  it('exposes seo defaults and merges partial seo overrides', async () => {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        seo: { siteUrl: 'https://custom-gurudwara.org' },
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SETTINGS_DATA_SOURCE, useValue: dataSource }],
    });

    const service = TestBed.inject(AppSettingsService);
    expect(service.seo().siteUrl).toBe('https://ricgurudwara.org');

    await service.loadSettings();

    expect(service.seo().siteUrl).toBe('https://custom-gurudwara.org');
    expect(service.seo().alternateNames).toEqual(DEFAULT_APP_SETTINGS.seo.alternateNames);
    expect(service.seo().defaultImageWidth).toBe(1200);
    expect(service.seo().defaultImageHeight).toBe(630);
    expect(service.seo().geo).toEqual({
      latitude: 37.479098,
      longitude: -77.517181,
    });
    expect(service.seo().openingHours?.[0]?.dayOfWeek).toEqual(['Sunday']);
  });

});
