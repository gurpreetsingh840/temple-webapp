import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { LocaleService } from '../../core/i18n/locale.service';
import { FragmentFocusService } from '../../shared/services/fragment-focus.service';
import { ReligiousServicesComponent } from './religious-services.component';

describe('ReligiousServicesComponent booking phone', () => {
  let fixture: ComponentFixture<ReligiousServicesComponent> | undefined;

  async function createComponent(phone: string): Promise<void> {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine
        .createSpy('loadSettings')
        .and.resolveTo({ contact: { phone } }),
    };

    TestBed.configureTestingModule({
      imports: [ReligiousServicesComponent],
      providers: [
        provideRouter([]),
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LocaleService, useValue: { instant: (key: string) => key } },
        {
          provide: FragmentFocusService,
          useValue: { focus: jasmine.createSpy('focus'), cleanup: jasmine.createSpy('cleanup') },
        },
      ],
    });

    await TestBed.inject(AppSettingsService).loadSettings();
    fixture = TestBed.createComponent(ReligiousServicesComponent);
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    TestBed.resetTestingModule();
  });

  it('omits the booking phone link while retaining the booking card and email', async () => {
    await createComponent('  ');
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.service-contact-links a[href^="tel:"]')).toBeNull();
    expect(root.querySelector('.service-contact-links .fa-phone')).toBeNull();
    expect(root.querySelector('.service-contact-links a[href^="mailto:"]')).not.toBeNull();
    expect(root.querySelector('#book-a-service')).not.toBeNull();
  });

  it('renders the booking phone link when a phone is available', async () => {
    await createComponent('804-555-0123');
    const phoneLink = fixture!.nativeElement.querySelector(
      '.service-contact-links a[href^="tel:"]'
    ) as HTMLAnchorElement | null;

    expect(phoneLink?.getAttribute('href')).toBe('tel:8045550123');
    expect(phoneLink?.textContent).toContain('804-555-0123');
  });
});
