import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { LocaleService } from '../../core/i18n/locale.service';
import { AnalyticsService } from '../../shared/services/analytics.service';
import { ContactInfoService } from '../../shared/services/contact-info.service';
import { EventsService } from '../events/events.service';
import { HomeComponent } from './home.component';

describe('HomeComponent phone display', () => {
  let fixture: ComponentFixture<HomeComponent> | undefined;

  async function createComponent(phone: string): Promise<void> {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine
        .createSpy('loadSettings')
        .and.resolveTo({ contact: { phone } }),
    };

    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LocaleService, useValue: { instant: (key: string) => key } },
        { provide: AnalyticsService, useValue: { trackEvent: jasmine.createSpy('trackEvent') } },
        { provide: EventsService, useValue: { getEvents: () => of({ events: [] }) } },
      ],
    });

    await TestBed.inject(AppSettingsService).loadSettings();
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    TestBed.resetTestingModule();
  });

  it('omits the visit phone action without hiding other visit details', async () => {
    await createComponent(' \t ');
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.visit-phone')).toBeNull();
    expect(root.querySelector('a[href^="tel:"]')).toBeNull();
    expect(root.querySelector('.visit-panel')).not.toBeNull();
    expect(root.querySelector('.visit-address')?.textContent).toContain('6611 Elkhart Road');
    expect(root.querySelector('.visit-email')?.textContent).toContain('ssricva@gmail.com');
  });

  it('renders the visit phone action when a phone is available', async () => {
    await createComponent('804-555-0123');
    const phoneLink = fixture!.nativeElement.querySelector(
      '.visit-phone'
    ) as HTMLAnchorElement | null;

    expect(phoneLink?.getAttribute('href')).toBe('tel:8045550123');
    expect(phoneLink?.textContent).toContain('804-555-0123');
  });
});
