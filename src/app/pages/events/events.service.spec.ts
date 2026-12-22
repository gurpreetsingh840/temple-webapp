import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { LOCALE_LOADER, LocaleLoader } from '../../core/i18n/locale-loader';
import { LocaleService } from '../../core/i18n/locale.service';
import { AppSettings, DEFAULT_APP_SETTINGS } from '../../core/models/app-settings.model';
import { ContactInfoService } from '../../shared/services/contact-info.service';
import {
  EventData,
  EventsService,
  classifyEventCategory,
  stripNanakshahiParenthetical,
} from './events.service';

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    events: {
      timeRange: '{{from}} - {{to}}',
      until: 'Until {{time}}',
    },
  }),
};

describe('EventsService', () => {
  let httpMock: HttpTestingController;
  async function createService(payload: Partial<AppSettings> = {}): Promise<EventsService> {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.callFake(async () => payload),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LOCALE_LOADER, useValue: localeLoader },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    const settings = TestBed.inject(AppSettingsService);
    const locale = TestBed.inject(LocaleService);
    await Promise.all([settings.loadSettings(), locale.loadLocale('en')]);
    TestBed.inject(ContactInfoService);
    return TestBed.inject(EventsService);
  }

  afterEach(() => {
    httpMock?.verify();
    jasmine.clock().uninstall();
    TestBed.resetTestingModule();
  });

  it('includes cross-year January events in the rolling window and sorts chronologically', async () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 11, 15, 12, 0, 0));
    const service = await createService();
    const events: EventData[] = [
      { id: 4, name: 'January Event', date: '2027-01-05', desc: 'Jan' },
      { id: 3, name: 'December Event', date: '2026-12-20', desc: 'Dec' },
      { id: 1, name: 'October Event', date: '2026-10-31', desc: 'Oct' },
      { id: 2, name: 'November Event', date: '2026-11-10', desc: 'Nov' },
      { id: 5, name: 'February Event', date: '2027-02-01', desc: 'Feb' },
    ];

    const resultPromise = firstValueFrom(service.getGroupedEvents());
    const request = httpMock.expectOne('assets/data/events.json');
    expect(request.request.method).toBe('GET');
    request.flush({ events });

    const result = await resultPromise;

    expect(result.displayedMonths).toEqual(['November', 'December', 'January']);
    expect(result.groupedEvents['November'].map(event => event.id)).toEqual([2]);
    expect(result.groupedEvents['December'].map(event => event.id)).toEqual([3]);
    expect(result.groupedEvents['January'].map(event => event.id)).toEqual([4]);
  });

  it('generates RFC-compliant all-day ICS entries with exclusive next-day end and escaping', async () => {
    const service = await createService({
      temple: { ...DEFAULT_APP_SETTINGS.temple, shortName: 'Test Gurudwara' },
      contact: {
        ...DEFAULT_APP_SETTINGS.contact,
        street: '',
        city: '',
        state: '',
        zip: '',
      },
    });
    const event: EventData = {
      id: 7,
      name: 'Guru Nanak Gurpurab, Celebration; Special',
      date: '2026-11-20',
      desc: 'Line one, with comma;\nand a second line',
    };

    const links = service.generateCalendarLinks(event);
    const ics = decodeURIComponent(links.ical.split(',')[1] ?? '');

    expect(ics).toContain('PRODID:-//Test Gurudwara//Events//EN');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261120');
    expect(ics).toContain('DTEND;VALUE=DATE:20261121');
    expect(ics).not.toMatch(/DTSTART[^\r\n]*Z/);
    expect(ics).toContain('SUMMARY:Guru Nanak Gurpurab\\, Celebration\\; Special');
    expect(ics).toContain('DESCRIPTION:Line one\\, with comma\\;\\nand a second line');
    expect(ics).not.toContain('LOCATION:');
    expect(ics).toContain('\r\n');
    expect(links.filename).toBe('event-7-guru-nanak-gurpurab-celebration-special.ics');
  });

  it('generates UTC timestamps and location for timed calendar events', async () => {
    const service = await createService();
    const event: EventData = {
      id: 9,
      name: 'Evening Kirtan',
      date: '2026-11-20',
      desc: 'Kirtan program',
      timeFrom: '18:30',
      timeTo: '20:00',
      location: 'Darbar Hall',
    };
    const start = new Date(2026, 10, 20, 18, 30, 0, 0);
    const end = new Date(2026, 10, 20, 20, 0, 0, 0);
    const toUtc = (date: Date): string =>
      `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(
        date.getUTCDate()
      ).padStart(2, '0')}T${String(date.getUTCHours()).padStart(2, '0')}${String(
        date.getUTCMinutes()
      ).padStart(2, '0')}${String(date.getUTCSeconds()).padStart(2, '0')}Z`;

    const links = service.generateCalendarLinks(event);
    const ics = decodeURIComponent(links.ical.split(',')[1] ?? '');

    expect(ics).toContain(`DTSTART:${toUtc(start)}`);
    expect(ics).toContain(`DTEND:${toUtc(end)}`);
    expect(ics).toContain('LOCATION:Darbar Hall');
    expect(links.google).toContain(`${toUtc(start)}/${toUtc(end)}`);
    expect(links.outlook).not.toContain('allday=');
    expect(links.outlook).toContain('startdt=');
    expect(links.filename).toBe('event-9-evening-kirtan.ics');
  });

  it('uses the shared category and Nanakshahi helpers', async () => {
    const service = await createService();
    const event: EventData = {
      id: 12,
      name: 'Guru Nanak Gurpurab (1 Kattak 553)',
      date: '2026-11-20',
      desc: 'Gurpurab',
    };

    expect(classifyEventCategory(event.name)).toBe('gurpurabs');
    expect(classifyEventCategory('Sangrand Chet')).toBe('sangrandMasya');
    expect(classifyEventCategory('Community Langar')).toBe('community');
    expect(service.getEventCategory(event)).toBe('gurpurabs');
    expect(service.getNanakshahiDate(event)).toBe('1 Kattak 553');
    expect(stripNanakshahiParenthetical(event.name)).toBe('Guru Nanak Gurpurab');
  });
});
