import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppSettings } from '../../core/models/app-settings.model';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { Banner, BannerService } from './banner.service';

describe('BannerService', () => {
  let httpMock: HttpTestingController;
  let dataSource: SettingsDataSource;

  beforeEach(() => {
    window.localStorage.clear();
    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({}),
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SETTINGS_DATA_SOURCE, useFactory: () => dataSource },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    window.localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('waits for settings before checking cache or requesting the configured URL', async () => {
    let resolveLoad: (value: Partial<AppSettings>) => void = () => undefined;
    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.returnValue(
        new Promise<Partial<AppSettings>>(resolve => {
          resolveLoad = resolve;
        })
      ),
    };

    const service = TestBed.inject(BannerService);

    expect(dataSource.loadSettings).toHaveBeenCalledTimes(1);
    httpMock.expectNone('/assets/data/banners.json');
    httpMock.expectNone('/assets/config/app-settings.json');

    resolveLoad({
      banners: {
        cacheTimeoutSeconds: 18000,
        dismissTimeoutSeconds: 432000,
        dataUrl: '/assets/data/custom-banners.json',
      },
    });
    await Promise.resolve();
    await new Promise(resolve => setTimeout(resolve));

    const request = httpMock.expectOne('/assets/data/custom-banners.json');
    expect(request.request.method).toBe('GET');

    const start = new Date(Date.now() - 86_400_000).toISOString();
    const end = new Date(Date.now() + 86_400_000).toISOString();
    const banners: Banner[] = [
      {
        id: 'test-banner',
        type: 'info',
        message: 'Test announcement',
        startDate: start,
        endDate: end,
      },
    ];
    request.flush({ banners });

    await new Promise(resolve => setTimeout(resolve));

    const emitted = await new Promise<Banner[]>(resolve => {
      service.getBanners().subscribe(resolve);
    });
    expect(emitted.map(banner => banner.id)).toEqual(['test-banner']);
    expect(window.localStorage.getItem('bannerData')).toContain('Test announcement');
  });

  it('uses configured cache timeout after settings resolve', async () => {
    const freshTime = Math.floor(Date.now() / 1000);
    const start = new Date(Date.now() - 86_400_000).toISOString();
    const end = new Date(Date.now() + 86_400_000).toISOString();
    window.localStorage.setItem(
      'bannerData',
      JSON.stringify([
        {
          id: 'cached-banner',
          type: 'info',
          message: 'Cached announcement',
          startDate: start,
          endDate: end,
        },
      ])
    );
    window.localStorage.setItem('bannerCacheTime', freshTime.toString());

    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        banners: {
          cacheTimeoutSeconds: 18000,
          dismissTimeoutSeconds: 432000,
          dataUrl: '/assets/data/custom-banners.json',
        },
      }),
    };

    const service = TestBed.inject(BannerService);

    await new Promise(resolve => setTimeout(resolve));
    httpMock.expectNone('/assets/data/custom-banners.json');

    const emitted = await new Promise<Banner[]>(resolve => {
      service.getBanners().subscribe(resolve);
    });
    expect(emitted.map(banner => banner.id)).toEqual(['cached-banner']);
  });

  it('records dismissal timestamps and hides archived banners from subscribers', async () => {
    const start = new Date(Date.now() - 86_400_000).toISOString();
    const end = new Date(Date.now() + 86_400_000).toISOString();
    const freshTime = Math.floor(Date.now() / 1000);
    window.localStorage.setItem(
      'bannerData',
      JSON.stringify([
        {
          id: 'dismiss-me',
          type: 'warning',
          message: 'Dismissible announcement',
          startDate: start,
          endDate: end,
        },
      ])
    );
    window.localStorage.setItem('bannerCacheTime', freshTime.toString());
    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        banners: {
          cacheTimeoutSeconds: 18000,
          dismissTimeoutSeconds: 432000,
          dataUrl: '/assets/data/custom-banners.json',
        },
      }),
    };

    const service = TestBed.inject(BannerService);
    await new Promise(resolve => setTimeout(resolve));
    httpMock.expectNone('/assets/data/custom-banners.json');

    const before = await new Promise<Banner[]>(resolve => {
      service.getBanners().subscribe(resolve);
    });
    expect(before.map(banner => banner.id)).toEqual(['dismiss-me']);

    service.dismissBanner('dismiss-me');

    const dismissed = JSON.parse(window.localStorage.getItem('dismissedBanners') ?? '{}');
    expect(typeof dismissed['dismiss-me']).toBe('number');
    expect(dismissed['dismiss-me']).toBeGreaterThan(0);

    const after = await new Promise<Banner[]>(resolve => {
      service.getBanners().subscribe(resolve);
    });
    expect(after).toEqual([]);
  });

  it('refetches when cached banners are expired or dismissed even if cache time is fresh', async () => {
    const freshTime = Math.floor(Date.now() / 1000);
    window.localStorage.setItem(
      'bannerData',
      JSON.stringify([
        {
          id: 'old-banner',
          type: 'info',
          message: 'Expired announcement',
          startDate: '2020-01-01T00:00:00.000Z',
          endDate: '2020-01-02T00:00:00.000Z',
        },
      ])
    );
    window.localStorage.setItem('bannerCacheTime', freshTime.toString());
    dataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        banners: {
          cacheTimeoutSeconds: 18000,
          dismissTimeoutSeconds: 432000,
          dataUrl: '/assets/data/custom-banners.json',
        },
      }),
    };

    const service = TestBed.inject(BannerService);
    await new Promise(resolve => setTimeout(resolve));

    const request = httpMock.expectOne('/assets/data/custom-banners.json');
    const start = new Date(Date.now() - 60_000).toISOString();
    const end = new Date(Date.now() + 86_400_000).toISOString();
    request.flush({
      banners: [
        {
          id: 'fresh-banner',
          type: 'primary',
          message: 'Fresh announcement',
          startDate: start,
          endDate: end,
        },
      ],
    });
    await new Promise(resolve => setTimeout(resolve));

    const emitted = await new Promise<Banner[]>(resolve => {
      service.getBanners().subscribe(resolve);
    });
    expect(emitted.map(banner => banner.id)).toEqual(['fresh-banner']);
  });

});
