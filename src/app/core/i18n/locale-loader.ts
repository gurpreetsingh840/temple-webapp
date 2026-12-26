import { HttpClient } from '@angular/common/http';
import { InjectionToken, Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type LocaleMessages = Record<string, unknown>;

export const DEFAULT_LOCALE = 'en';

export interface LocaleLoader {
  loadLocale(locale: string): Promise<LocaleMessages>;
}

@Injectable({ providedIn: 'root' })
export class JsonLocaleLoader implements LocaleLoader {
  private readonly http = inject(HttpClient);

  loadLocale(locale: string): Promise<LocaleMessages> {
    return firstValueFrom(this.http.get<LocaleMessages>(`/assets/i18n/${locale}.json`));
  }
}

export const LOCALE_LOADER = new InjectionToken<LocaleLoader>('LOCALE_LOADER', {
  providedIn: 'root',
  factory: () => inject(JsonLocaleLoader),
});
