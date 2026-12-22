import { HttpClient } from '@angular/common/http';
import { InjectionToken, Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AppSettings } from '../models/app-settings.model';

export interface SettingsDataSource {
  loadSettings(): Promise<Partial<AppSettings>>;
}

@Injectable({ providedIn: 'root' })
export class JsonSettingsDataSource implements SettingsDataSource {
  private readonly http = inject(HttpClient);

  loadSettings(): Promise<Partial<AppSettings>> {
    return firstValueFrom(this.http.get<Partial<AppSettings>>('/assets/config/app-settings.json'));
  }
}

export const SETTINGS_DATA_SOURCE = new InjectionToken<SettingsDataSource>('SETTINGS_DATA_SOURCE', {
  providedIn: 'root',
  factory: () => inject(JsonSettingsDataSource),
});
