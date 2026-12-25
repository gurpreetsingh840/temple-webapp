import { TestBed } from '@angular/core/testing';
import { ContactSettings, DEFAULT_APP_SETTINGS } from '../../core/models/app-settings.model';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { ContactInfoService } from './contact-info.service';

describe('ContactInfoService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  async function createService(contact: Partial<ContactSettings>): Promise<ContactInfoService> {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine
        .createSpy('loadSettings')
        .and.resolveTo({ contact: { ...DEFAULT_APP_SETTINGS.contact, ...contact } }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SETTINGS_DATA_SOURCE, useValue: dataSource }],
    });

    const settings = TestBed.inject(AppSettingsService);
    await settings.loadSettings();
    return TestBed.inject(ContactInfoService);
  }

  it('derives address, phone, email, tel href, and maps URL from settings', async () => {
    const service = await createService({
      street: '123 Temple Road',
      city: 'Richmond',
      state: 'VA',
      zip: '23220',
      phone: '+1 (804) 555-0123',
      email: 'hello@example.org',
      mapsBaseUrl: 'https://maps.example.test/dir?api=1',
    });

    expect(service.address).toEqual({
      street: '123 Temple Road',
      city: 'Richmond',
      state: 'VA',
      zip: '23220',
    });
    expect(service.phone).toBe('+1 (804) 555-0123');
    expect(service.email).toBe('hello@example.org');
    expect(service.getFullAddress()).toBe('123 Temple Road, Richmond, VA 23220');
    expect(service.getTelHref()).toBe('tel:+18045550123');
    expect(service.getMapsUrl()).toBe(
      'https://maps.example.test/dir?api=1&destination=123%20Temple%20Road%2C%20Richmond%2C%20VA%2023220&travelmode=driving'
    );
  });

  it('normalizes local phone numbers without a country prefix', async () => {
    const service = await createService({ phone: '(804) 292-1546' });
    expect(service.getTelHref()).toBe('tel:8042921546');
  });

  it('detects available phone values without accepting blank or non-string values', async () => {
    const service = await createService({});

    expect(service.hasPhoneNumber('+1 (804) 555-0123')).toBe(true);
    expect(service.hasPhoneNumber('  804-555-0123  ')).toBe(true);
    expect(service.hasPhoneNumber('')).toBe(false);
    expect(service.hasPhoneNumber(' \t\n ')).toBe(false);
    expect(service.hasPhoneNumber(null)).toBe(false);
    expect(service.hasPhoneNumber(undefined)).toBe(false);
    expect(service.hasPhoneNumber(8045550123)).toBe(false);
  });
});
