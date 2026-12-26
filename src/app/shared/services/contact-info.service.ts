import { Injectable, computed, inject } from '@angular/core';
import { AppSettingsService } from '../../core/config/app-settings.service';

export interface ContactInfo {
  readonly address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  readonly phone: string;
  readonly email: string;
  getFullAddress(): string;
  getTelHref(): string;
  getMapsUrl(): string;
}

@Injectable({
  providedIn: 'root',
})
export class ContactInfoService implements ContactInfo {
  private readonly settings = inject(AppSettingsService);

  private readonly contact = computed(() => this.settings.contact());

  private readonly addressSignal = computed(() => {
    const contact = this.contact();
    return {
      street: contact.street,
      city: contact.city,
      state: contact.state,
      zip: contact.zip,
    };
  });

  get address() {
    return this.addressSignal();
  }

  get phone(): string {
    return this.contact().phone;
  }

  hasPhoneNumber(phone: unknown): phone is string {
    return typeof phone === 'string' && phone.trim().length > 0;
  }

  get email(): string {
    return this.contact().email;
  }

  getFullAddress(): string {
    const contact = this.contact();
    const cityState = [contact.city, contact.state].filter(Boolean).join(', ');
    const cityStateZip = [cityState, contact.zip].filter(Boolean).join(' ');
    return [contact.street, cityStateZip].filter(Boolean).join(', ');
  }

  getTelHref(): string {
    const phone = this.phone.trim();
    const digits = phone.replace(/\D/g, '');
    return `tel:${phone.startsWith('+') ? '+' : ''}${digits}`;
  }

  getMapsUrl(): string {
    const base = this.contact().mapsBaseUrl || 'https://www.google.com/maps/dir/?api=1';
    const separator = base.includes('?') ? '&' : '?';
    return `${base}${separator}destination=${encodeURIComponent(this.getFullAddress())}&travelmode=driving`;
  }
}
