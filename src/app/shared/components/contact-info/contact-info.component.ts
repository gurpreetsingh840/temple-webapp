import { Component, inject, input } from '@angular/core';
import { AnalyticsEvent } from '../../enums/analytics-events.enum';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { AnalyticsService } from '../../services/analytics.service';
import { ContactInfoService } from '../../services/contact-info.service';

@Component({
  selector: 'app-contact-info',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div [class]="containerClass()">
      @if (showAddress()) {
        <p [class]="textClass()">{{ contactInfo.address.street }}</p>
        <p [class]="textClass()">
          {{ contactInfo.address.city }}, {{ contactInfo.address.state }}
          {{ contactInfo.address.zip }}
        </p>
      }

      @if (showPhone() && contactInfo.hasPhoneNumber(contactInfo.phone)) {
        <p [class]="textClass()">
          <i class="fa-solid fa-phone contact-icon" aria-hidden="true"></i>
          <a [href]="contactInfo.getTelHref()" class="link-base">
            {{ contactInfo.phone }}
          </a>
        </p>
      }

      @if (showEmail()) {
        <p [class]="textClass()">
          <i class="fa-solid fa-envelope contact-icon" aria-hidden="true"></i>
          <a [href]="'mailto:' + contactInfo.email" class="link-base">
            {{ contactInfo.email }}
          </a>
        </p>
      }

      @if (showDirections()) {
        <a
          [href]="contactInfo.getMapsUrl()"
          target="_blank"
          rel="noopener noreferrer"
          [class]="directionsClass()"
          (click)="trackDirections()">
          <i class="fa-solid fa-location-dot contact-icon" aria-hidden="true"></i>
          {{ 'contactInfo.getDirections' | translate }}
          <span class="sr-only">{{ 'a11y.opensInNewTab' | translate }}</span>
        </a>
      }
    </div>
  `,
  styles: [
    `
      .contact-icon {
        width: 1.5rem;
        margin-right: 0.5rem;
        color: var(--accent-saffron-strong);
        text-align: center;
      }
    `,
  ],
})
export class ContactInfoComponent {
  showAddress = input<boolean>(true);
  showPhone = input<boolean>(true);
  showEmail = input<boolean>(true);
  showDirections = input<boolean>(true);
  containerClass = input<string>('');
  textClass = input<string>('text-body');
  directionsClass = input<string>('link-base');

  public contactInfo = inject(ContactInfoService);
  private analytics = inject(AnalyticsService);

  trackDirections(): void {
    this.analytics.trackEvent(AnalyticsEvent.GET_DIRECTIONS, {});
  }
}
