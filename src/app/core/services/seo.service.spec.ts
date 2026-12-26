import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { AppSettingsService } from '../config/app-settings.service';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../config/settings-data-source';
import { LOCALE_LOADER, LocaleLoader } from '../i18n/locale-loader';
import { LocaleService } from '../i18n/locale.service';
import { SeoService } from './seo.service';

const mockLocaleLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    nav: {
      home: 'Home',
      services: 'Services',
    },
    meta: {
      home: {
        title: '{{temple}}',
        description: 'Home description for {{temple}}.',
      },
      about: {
        title: 'About Us',
        description: 'About {{temple}}.',
      },
      akhandPath: {
        title: 'Akhand Path',
        description: 'Akhand Path at {{temple}}.',
      },
      notFound: {
        title: 'Page Not Found',
        description: 'Missing page on {{temple}}.',
      },
    },
  }),
};

describe('SeoService', () => {
  let service: SeoService;
  let meta: Meta;
  let title: Title;
  let doc: Document;

  const configure = async (settingsOverride: Record<string, unknown> = {}) => {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine.createSpy('loadSettings').and.resolveTo({
        socialLinks: {
          facebook: 'https://www.facebook.com/example',
          invalid: '',
        },
        ...settingsOverride,
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LOCALE_LOADER, useValue: mockLocaleLoader },
      ],
    });

    await TestBed.inject(AppSettingsService).loadSettings();
    await TestBed.inject(LocaleService).loadLocale('en');

    service = TestBed.inject(SeoService);
    meta = TestBed.inject(Meta);
    title = TestBed.inject(Title);
    doc = TestBed.inject(DOCUMENT);
  };

  afterEach(() => {
    doc?.head.querySelectorAll('link[rel="canonical"]').forEach(el => el.remove());
    doc?.head.querySelector('#temple-structured-data')?.remove();
    TestBed.resetTestingModule();
  });

  it('updates home metadata, deduplicates canonical, and writes JSON-LD without breadcrumbs', async () => {
    await configure();
    const extraCanonical = doc.createElement('link');
    extraCanonical.rel = 'canonical';
    extraCanonical.href = 'https://www.example.com/';
    doc.head.appendChild(extraCanonical);
    const secondCanonical = doc.createElement('link');
    secondCanonical.rel = 'canonical';
    secondCanonical.href = 'https://www.example.com/dup';
    doc.head.appendChild(secondCanonical);

    service.updateRouteSeo({
      url: '/?ref=test#top',
      titleKey: 'meta.home.title',
      descriptionKey: 'meta.home.description',
      homeTitle: true,
    });

    expect(title.getTitle()).toBe('Gurudwara Singh Sabha Richmond VA');
    expect(meta.getTag('name="description"')?.content).toBe(
      'Home description for Gurudwara Singh Sabha Richmond VA.'
    );
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
    expect(meta.getTag('property="og:url"')?.content).toBe('https://ricgurudwara.org/');
    expect(meta.getTag('property="og:image"')?.content).toBe(
      'https://ricgurudwara.org/assets/golden-temple-dawn.jpg'
    );

    const canonicals = doc.head.querySelectorAll('link[rel="canonical"]');
    expect(canonicals.length).toBe(1);
    expect(canonicals[0].getAttribute('href')).toBe('https://ricgurudwara.org/');

    const jsonLdEl = doc.head.querySelector('#temple-structured-data');
    expect(jsonLdEl).toBeTruthy();
    const parsed = JSON.parse(jsonLdEl!.textContent || '{}');
    expect(parsed['@graph'].some((item: { '@type': string }) => item['@type'] === 'WebSite')).toBe(
      true
    );
    expect(
      parsed['@graph'].some((item: { '@type': string }) => item['@type'] === 'PlaceOfWorship')
    ).toBe(true);
    expect(
      parsed['@graph'].some((item: { '@type': string }) => item['@type'] === 'BreadcrumbList')
    ).toBe(false);

    const place = parsed['@graph'].find(
      (item: { '@type': string }) => item['@type'] === 'PlaceOfWorship'
    );
    expect(place.geo).toEqual({
      '@type': 'GeoCoordinates',
      latitude: 37.479098,
      longitude: -77.517181,
    });
    expect(place.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday'],
        opens: '05:30',
        closes: '17:00',
      },
    ]);
  });

  it('adds normalized canonical and 3-level breadcrumbs for service detail pages', async () => {
    await configure({ contact: { phone: '' } });

    service.updateRouteSeo({
      url: '/services/akhand-path/?source=nav#schedule',
      titleKey: 'meta.akhandPath.title',
      descriptionKey: 'meta.akhandPath.description',
    });

    expect(title.getTitle()).toBe('Akhand Path - Gurudwara Singh Sabha Richmond VA');
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://ricgurudwara.org/services/akhand-path'
    );

    const parsed = JSON.parse(
      doc.head.querySelector('#temple-structured-data')?.textContent || '{}'
    );
    const place = parsed['@graph'].find(
      (item: { '@type': string }) => item['@type'] === 'PlaceOfWorship'
    );
    expect(place.telephone).toBeUndefined();
    expect(place.sameAs).toEqual(['https://www.facebook.com/example']);

    const breadcrumbs = parsed['@graph'].find(
      (item: { '@type': string }) => item['@type'] === 'BreadcrumbList'
    );
    expect(breadcrumbs.itemListElement.length).toBe(3);
    expect(breadcrumbs.itemListElement[1].name).toBe('Services');
    expect(breadcrumbs.itemListElement[2].name).toBe('Akhand Path');
  });

  it('sets noindex and omits breadcrumbs on not-found routes', async () => {
    await configure();

    service.updateRouteSeo({
      url: '/missing-page',
      titleKey: 'meta.notFound.title',
      descriptionKey: 'meta.notFound.description',
      noIndex: true,
    });

    expect(meta.getTag('name="robots"')?.content).toBe('noindex, nofollow');
    const parsed = JSON.parse(
      doc.head.querySelector('#temple-structured-data')?.textContent || '{}'
    );
    expect(
      parsed['@graph'].some((item: { '@type': string }) => item['@type'] === 'BreadcrumbList')
    ).toBe(false);
  });
});
