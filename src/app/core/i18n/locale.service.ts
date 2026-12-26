import { Injectable, inject, signal } from '@angular/core';
import { DEFAULT_LOCALE, LOCALE_LOADER, LocaleLoader, LocaleMessages } from './locale-loader';

export type TranslateParams = Record<string, string | number>;

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly loader: LocaleLoader = inject(LOCALE_LOADER);
  private readonly currentLocale = signal(DEFAULT_LOCALE);
  private readonly dictionaries = signal<Record<string, LocaleMessages>>({});
  private readonly pendingLoads = new Map<string, Promise<void>>();

  readonly locale = this.currentLocale.asReadonly();
  readonly loaded = signal(false);
  readonly loadError = signal<unknown>(null);

  loadLocale(locale: string = this.currentLocale()): Promise<void> {
    if (this.dictionaries()[locale]) {
      return Promise.resolve();
    }

    const pending = this.pendingLoads.get(locale);
    if (pending) {
      return pending;
    }

    const load = this.fetchLocale(locale);
    this.pendingLoads.set(locale, load);
    return load;
  }

  async setLocale(locale: string): Promise<void> {
    await this.loadLocale(locale);
    this.currentLocale.set(locale);
  }

  instant(key: string, params?: TranslateParams): string {
    const dictionaries = this.dictionaries();
    const active = this.resolve(dictionaries[this.currentLocale()], key);
    const fallback = this.resolve(dictionaries[DEFAULT_LOCALE], key);
    const template = active ?? fallback ?? key;
    return interpolate(template, params);
  }

  formatDate(
    value: Date | string | number,
    options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }
  ): string {
    const date = value instanceof Date ? value : new Date(value);
    return new Intl.DateTimeFormat(this.currentLocale(), options).format(date);
  }

  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(this.currentLocale(), options).format(value);
  }

  private async fetchLocale(locale: string): Promise<void> {
    try {
      const messages = await this.loader.loadLocale(locale);
      this.dictionaries.update(current => ({ ...current, [locale]: messages }));
      this.loadError.set(null);
    } catch (error) {
      console.error(`Failed to load locale "${locale}":`, error);
      this.loadError.set(error);
    } finally {
      this.pendingLoads.delete(locale);
      this.loaded.set(true);
    }
  }

  private resolve(messages: LocaleMessages | undefined, key: string): string | undefined {
    if (!messages) {
      return undefined;
    }

    let current: unknown = messages;
    for (const segment of key.split('.')) {
      if (
        !current ||
        typeof current !== 'object' ||
        Array.isArray(current) ||
        !(segment in current)
      ) {
        return undefined;
      }
      current = (current as LocaleMessages)[segment];
    }

    return typeof current === 'string' ? current : undefined;
  }
}

function interpolate(template: string, params?: TranslateParams): string {
  if (!params) {
    return template;
  }

  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match
  );
}
