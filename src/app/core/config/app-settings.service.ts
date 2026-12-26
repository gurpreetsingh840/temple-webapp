import { Injectable, computed, inject, signal } from '@angular/core';
import { FirebaseOptions } from 'firebase/app';
import {
  AppSettings,
  BannerSettings,
  ContactSettings,
  DEFAULT_APP_SETTINGS,
  DonationSettings,
  FeatureFlags,
  GallerySettings,
  ManagementMember,
  ScheduleSettings,
  SocialLinksSettings,
  SeoSettings,
  TempleSettings,
  VolunteerSettings,
} from '../models/app-settings.model';
import { SETTINGS_DATA_SOURCE } from './settings-data-source';

@Injectable({
  providedIn: 'root',
})
export class AppSettingsService {
  private readonly dataSource = inject(SETTINGS_DATA_SOURCE);
  private readonly settingsSignal = signal<AppSettings>(DEFAULT_APP_SETTINGS);
  private loadingPromise: Promise<void> | null = null;

  readonly loaded = signal(false);
  readonly loadError = signal<unknown>(null);

  readonly temple = computed<TempleSettings>(() => this.settingsSignal().temple);
  readonly seo = computed<SeoSettings>(() => this.settingsSignal().seo);
  readonly contact = computed<ContactSettings>(() => this.settingsSignal().contact);
  readonly management = computed<ManagementMember[]>(() => this.settingsSignal().management);
  readonly schedules = computed<ScheduleSettings>(() => this.settingsSignal().schedules);
  readonly volunteer = computed<VolunteerSettings>(() => this.settingsSignal().volunteer);
  readonly gallery = computed<GallerySettings>(() => this.settingsSignal().gallery);
  readonly donation = computed<DonationSettings>(() => this.settingsSignal().donation);
  readonly socialLinks = computed<SocialLinksSettings>(() => this.settingsSignal().socialLinks);
  readonly firebase = computed<FirebaseOptions>(() => this.settingsSignal().firebase);
  readonly features = computed<FeatureFlags>(() => this.settingsSignal().features);
  readonly bannerSettings = computed<BannerSettings>(() => this.settingsSignal().banners);

  /**
   * Loads settings once and shares the same promise with every caller so
   * startup code and consumers cannot race each other.
   */
  loadSettings(): Promise<void> {
    if (!this.loadingPromise) {
      this.loadingPromise = this.initializeSettings();
    }

    return this.loadingPromise;
  }

  get settings(): AppSettings {
    return this.settingsSignal();
  }

  get banners(): BannerSettings {
    return this.settingsSignal().banners;
  }

  get<K extends keyof AppSettings>(key: K): AppSettings[K] {
    return this.settingsSignal()[key];
  }

  getDonationSettings(): DonationSettings {
    return this.settingsSignal().donation;
  }

  getFirebaseConfig(): FirebaseOptions {
    return this.settingsSignal().firebase;
  }

  private async initializeSettings(): Promise<void> {
    try {
      const payload = await this.dataSource.loadSettings();
      this.settingsSignal.set(mergeWithDefaults(payload));
      this.loadError.set(null);
    } catch (error) {
      console.error('Failed to load app settings:', error);
      this.settingsSignal.set(DEFAULT_APP_SETTINGS);
      this.loadError.set(error);
    } finally {
      this.loaded.set(true);
    }
  }
}

function mergeWithDefaults(payload: Partial<AppSettings> | null | undefined): AppSettings {
  return mergeValue(DEFAULT_APP_SETTINGS, payload) as AppSettings;
}

function mergeValue(base: unknown, override: unknown): unknown {
  if (override === undefined) {
    return base;
  }

  if (Array.isArray(base) || Array.isArray(override)) {
    return Array.isArray(override) ? override : base;
  }

  if (isRecord(base) && isRecord(override)) {
    const merged: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      merged[key] = mergeValue(base[key], value);
    }
    return merged;
  }

  return override;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
