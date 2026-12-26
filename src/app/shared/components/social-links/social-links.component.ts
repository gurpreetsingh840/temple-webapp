import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../../core/i18n/locale.service';
import { AnalyticsEvent } from '../../enums/analytics-events.enum';
import { AnalyticsService } from '../../services/analytics.service';
import { AppSettingsService } from '../../services/app-settings.service';

@Component({
  selector: 'app-social-links',
  standalone: true,
  templateUrl: './social-links.component.html',
  styleUrls: ['./social-links.component.css'],
})
export class SocialLinksComponent {
  location = input<string>('footer');

  private readonly analyticsService = inject(AnalyticsService);
  private readonly appSettingsService = inject(AppSettingsService);
  private readonly locale = inject(LocaleService);

  readonly links = computed<SocialLinkEntry[]>(() =>
    Object.entries(this.appSettingsService.socialLinks())
      .filter(([, url]) => typeof url === 'string' && url.length > 0)
      .map(([platform, url]) => ({ platform, url }))
  );

  platformLabel(platform: string): string {
    const key = `social.platforms.${platform}`;
    const translated = this.locale.instant(key);
    return translated === key ? platform : translated;
  }

  ariaLabel(platform: string): string {
    const opens = this.locale.instant('a11y.opensInNewTab');
    if (platform === 'github') {
      return `${this.locale.instant('social.openGithub')} ${opens}`;
    }
    return `${this.locale.instant('social.openPlatform', {
      platform: this.platformLabel(platform),
    })} ${opens}`;
  }

  trackSocialLinkClick(platform: string): void {
    this.analyticsService.trackEvent(AnalyticsEvent.SOCIAL_LINK_CLICK, {
      location: this.location(),
      platform,
    });
  }
}

interface SocialLinkEntry {
  platform: string;
  url: string;
}
