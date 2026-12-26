import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { JsonLocaleLoader, LOCALE_LOADER, LocaleLoader, LocaleMessages } from './locale-loader';
import { LocaleService } from './locale.service';

@Component({
  standalone: true,
  imports: [TranslatePipe],
  template: "<span>{{ 'greeting' | translate: { name: 'Waheguru' } }}</span>",
})
class TranslationHostComponent {}

describe('LocaleService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loads messages through a custom locale loader and interpolates params', async () => {
    const loader: LocaleLoader = {
      loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
        greeting: 'Hello {{name}}',
        nested: { count: '{{count}} items' },
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_LOADER, useValue: loader }],
    });

    const service = TestBed.inject(LocaleService);
    expect(service.instant('greeting')).toBe('greeting');

    await service.loadLocale('en');

    expect(loader.loadLocale).toHaveBeenCalledWith('en');
    expect(service.loaded()).toBe(true);
    expect(service.instant('greeting', { name: 'Waheguru' })).toBe('Hello Waheguru');
    expect(service.instant('nested.count', { count: 3 })).toBe('3 items');
    expect(service.instant('missing.key')).toBe('missing.key');
  });

  it('deduplicates concurrent locale loads', async () => {
    let resolveMessages: (value: LocaleMessages) => void = () => undefined;
    const loader: LocaleLoader = {
      loadLocale: jasmine.createSpy('loadLocale').and.returnValue(
        new Promise<LocaleMessages>(resolve => {
          resolveMessages = resolve;
        })
      ),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_LOADER, useValue: loader }],
    });

    const service = TestBed.inject(LocaleService);
    const first = service.loadLocale('en');
    const second = service.loadLocale('en');

    expect(loader.loadLocale).toHaveBeenCalledTimes(1);
    resolveMessages({ greeting: 'Hello' });
    await Promise.all([first, second]);
    expect(service.instant('greeting')).toBe('Hello');
  });

  it('falls back to English when the active locale lacks a key', async () => {
    const dictionaries: Record<string, LocaleMessages> = {
      en: { greeting: 'Hello', onlyEnglish: 'English fallback' },
      pa: { greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ' },
    };
    const loader: LocaleLoader = {
      loadLocale: jasmine
        .createSpy('loadLocale')
        .and.callFake(locale => Promise.resolve(dictionaries[locale] ?? {})),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_LOADER, useValue: loader }],
    });

    const service = TestBed.inject(LocaleService);
    await service.loadLocale('en');
    await service.setLocale('pa');

    expect(service.locale()).toBe('pa');
    expect(service.instant('greeting')).toBe('ਸਤ ਸ੍ਰੀ ਅਕਾਲ');
    expect(service.instant('onlyEnglish')).toBe('English fallback');
  });

  it('records a load error and resolves when loading fails', async () => {
    const error = new Error('locale offline');
    const consoleSpy = spyOn(console, 'error');
    const loader: LocaleLoader = {
      loadLocale: jasmine.createSpy('loadLocale').and.rejectWith(error),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_LOADER, useValue: loader }],
    });

    const service = TestBed.inject(LocaleService);
    await service.loadLocale('en');

    expect(service.loaded()).toBe(true);
    expect(service.loadError()).toBe(error);
    expect(service.instant('greeting')).toBe('greeting');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('formats dates using the active locale', async () => {
    const loader: LocaleLoader = {
      loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({}),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_LOADER, useValue: loader }],
    });

    const service = TestBed.inject(LocaleService);
    await service.loadLocale('en');
    expect(service.formatDate(new Date(2024, 0, 2), { month: 'long', day: 'numeric' })).toContain(
      'January'
    );
  });
});

describe('JsonLocaleLoader', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('fetches locale JSON from the assets path', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const loader = TestBed.inject(JsonLocaleLoader);

    const promise = loader.loadLocale('en');
    const request = httpMock.expectOne('/assets/i18n/en.json');
    expect(request.request.method).toBe('GET');
    request.flush({ greeting: 'Hello' });

    await expectAsync(promise).toBeResolvedTo({ greeting: 'Hello' });
    httpMock.verify();
  });
});

describe('TranslatePipe', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders translated messages with params', async () => {
    const loader: LocaleLoader = {
      loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
        greeting: 'Hello {{name}}',
      }),
    };
    TestBed.configureTestingModule({
      imports: [TranslationHostComponent],
      providers: [{ provide: LOCALE_LOADER, useValue: loader }],
    });

    await TestBed.inject(LocaleService).loadLocale('en');
    const fixture = TestBed.createComponent(TranslationHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Hello Waheguru');
  });
});
