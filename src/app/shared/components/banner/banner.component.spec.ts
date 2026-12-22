import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { LOCALE_LOADER, LocaleLoader } from '../../../core/i18n/locale-loader';
import { LocaleService } from '../../../core/i18n/locale.service';
import { Banner, BannerService } from '../../services/banner.service';
import { BannerComponent } from './banner.component';

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    banner: {
      learnMore: 'Learn More',
      dismiss: 'Dismiss announcement: {{message}}',
      regionLabel: 'Announcements',
      messages: { localized: 'Localized announcement text' },
    },
  }),
};

describe('BannerComponent', () => {
  let fixture: ComponentFixture<BannerComponent>;
  let bannerService: jasmine.SpyObj<Pick<BannerService, 'getBanners' | 'dismissBanner'>>;

  const banners: Banner[] = [
    {
      id: 'info-banner',
      type: 'info',
      message: 'Fallback message',
      messageKey: 'banner.messages.localized',
      link: '/events',
      startDate: '2020-01-01T00:00:00.000Z',
      endDate: '2099-01-01T00:00:00.000Z',
    },
    {
      id: 'primary-banner',
      type: 'primary',
      message: 'Primary announcement',
      startDate: '2020-01-01T00:00:00.000Z',
      endDate: '2099-01-01T00:00:00.000Z',
    },
    {
      id: 'warning-banner',
      type: 'warning',
      message: 'Warning announcement',
      startDate: '2020-01-01T00:00:00.000Z',
      endDate: '2099-01-01T00:00:00.000Z',
    },
  ];

  beforeEach(async () => {
    bannerService = {
      getBanners: jasmine.createSpy('getBanners').and.returnValue(of(banners)),
      dismissBanner: jasmine.createSpy('dismissBanner'),
    };

    TestBed.configureTestingModule({
      imports: [BannerComponent],
      providers: [
        provideRouter([]),
        { provide: BannerService, useValue: bannerService },
        { provide: LOCALE_LOADER, useValue: localeLoader },
      ],
    });

    await TestBed.inject(LocaleService).loadLocale('en');
    fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('renders localized, type-styled banners in a live region with accessible dismiss names', () => {
    const region = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.banner-region')!;
    expect(region.getAttribute('role')).toBe('status');
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-label')).toBe('Announcements');

    const items: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.banner-item')
    );
    expect(items.length).toBe(3);
    expect(items[0].classList.contains('banner-bar')).toBe(true);
    expect(items[1].classList.contains('banner-bar--primary')).toBe(true);
    expect(items[2].classList.contains('banner-bar--warning')).toBe(true);

    expect(items[0].textContent).toContain('Localized announcement text');
    expect(items[0].querySelector('.banner-link')?.textContent).toContain('Learn More');

    const dismissButton = items[0].querySelector<HTMLButtonElement>('.banner-dismiss')!;
    expect(dismissButton.getAttribute('aria-label')).toBe(
      'Dismiss announcement: Localized announcement text'
    );
    expect(dismissButton.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('dismisses a banner through the service and removes it from the view', () => {
    const firstDismiss =
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.banner-dismiss')!;
    firstDismiss.click();
    fixture.detectChanges();

    expect(bannerService.dismissBanner).toHaveBeenCalledOnceWith('info-banner');
    expect(fixture.nativeElement.querySelectorAll('.banner-item').length).toBe(2);
    expect(fixture.nativeElement.textContent).not.toContain('Localized announcement text');
  });

  it('renders nothing when there are no active banners', () => {
    bannerService.getBanners.and.returnValue(of([]));
    const emptyFixture = TestBed.createComponent(BannerComponent);
    emptyFixture.detectChanges();
    expect(emptyFixture.nativeElement.querySelector('.banner-region')).toBeNull();
    emptyFixture.destroy();
  });
});
