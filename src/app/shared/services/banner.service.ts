import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, firstValueFrom, map } from 'rxjs';
import { AppSettingsService } from './app-settings.service';

export interface Banner {
  id: string;
  type: 'info' | 'primary' | 'warning';
  message: string;
  messageKey?: string;
  link?: string;
  startDate: string;
  endDate: string;
}

interface BannerData {
  banners: Banner[];
}

@Injectable({
  providedIn: 'root',
})
export class BannerService {
  private readonly http = inject(HttpClient);
  private readonly settings = inject(AppSettingsService);
  private readonly banners = new BehaviorSubject<Banner[]>([]);

  constructor() {
    void this.loadBanners();
  }

  private async loadBanners(): Promise<void> {
    try {
      await this.settings.loadSettings();
    } catch (error) {
      console.error('Failed to load settings before banners:', error);
    }

    const now = Math.floor(Date.now() / 1000);
    const cached = this.readStorage('bannerData');
    const cacheTime = parseInt(this.readStorage('bannerCacheTime') ?? '0', 10) || 0;
    const cacheFresh =
      cached !== null && now - cacheTime < this.settings.banners.cacheTimeoutSeconds;

    if (cacheFresh) {
      const parsed = this.parseBanners(cached);
      if (parsed && this.hasVisibleBanners(parsed)) {
        this.banners.next(parsed);
        return;
      }
    }

    try {
      const data = await firstValueFrom(
        this.http.get<BannerData>(this.settings.banners.dataUrl)
      );
      if (data?.banners) {
        this.writeStorage('bannerData', JSON.stringify(data.banners));
        this.writeStorage('bannerCacheTime', now.toString());
        this.banners.next(data.banners);
      }
    } catch (error) {
      console.error('Failed to load banners:', error);
    }
  }

  getBanners(): Observable<Banner[]> {
    return this.banners.asObservable().pipe(map(banners => this.filterActive(banners)));
  }

  dismissBanner(bannerId: string): void {
    const dismissed = this.getDismissedBanners();
    dismissed[bannerId] = Math.floor(Date.now() / 1000);
    this.writeStorage('dismissedBanners', JSON.stringify(dismissed));
    this.banners.next([...this.banners.value]);
  }

  private filterActive(banners: Banner[]): Banner[] {
    const now = new Date();
    const dismissedBanners = this.getDismissedBanners();

    return banners.filter(banner => {
      const startDate = new Date(banner.startDate);
      const endDate = new Date(banner.endDate);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        return false;
      }

      const isDismissed = dismissedBanners[banner.id];
      const dismissExpired =
        !isDismissed ||
        Math.floor(now.getTime() / 1000) - isDismissed >
          this.settings.banners.dismissTimeoutSeconds;

      return now >= startDate && now <= endDate && dismissExpired;
    });
  }

  private hasVisibleBanners(banners: Banner[]): boolean {
    return this.filterActive(banners).length > 0;
  }

  private parseBanners(raw: string): Banner[] | null {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Banner[]) : null;
    } catch {
      return null;
    }
  }

  private getDismissedBanners(): { [key: string]: number } {
    const dismissed = this.readStorage('dismissedBanners');
    if (!dismissed) {
      return {};
    }

    try {
      const parsed = JSON.parse(dismissed);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  private readStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage may be unavailable (private mode); banners still work in-memory.
    }
  }
}
