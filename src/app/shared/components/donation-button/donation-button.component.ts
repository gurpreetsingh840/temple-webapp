import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../../core/i18n/locale.service';
import { AnalyticsEvent } from '../../enums/analytics-events.enum';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { AnalyticsService } from '../../services/analytics.service';
import { AppSettingsService } from '../../services/app-settings.service';

@Component({
  selector: 'app-donation-button',
  templateUrl: './donation-button.component.html',
  imports: [RouterLink, TranslatePipe],
  standalone: true,
  styles: [
    `
      .support-section {
        display: grid;
        gap: 0.75rem;
      }

      .support-title {
        margin: 0;
        font-size: 1.05rem;
      }

      .support-description {
        margin: 0;
      }
    `,
  ],
})
export class DonationButtonComponent {
  buttonClass = input<string>('');
  context = input<'default' | 'contact' | 'footer'>('default');
  showTitle = input<boolean>(true);

  private readonly appSettingsService = inject(AppSettingsService);
  private readonly analytics = inject(AnalyticsService);
  private readonly locale = inject(LocaleService);

  readonly donationSettings = computed(() => this.appSettingsService.donation());
  readonly supportMessage = computed(() => ({
    title: this.locale.instant(`donation.${this.context()}.title`),
    description: this.locale.instant(`donation.${this.context()}.description`),
  }));
  readonly resolvedButtonClass = computed(() => this.buttonClass() || 'btn-primary');

  trackContactManagement(): void {
    this.analytics.trackEvent(AnalyticsEvent.CONTACT_MANAGEMENT, {
      category: 'Donation',
    });
  }
}
