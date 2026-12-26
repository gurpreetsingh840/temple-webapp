import { Component, computed, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { ManagementMember } from '../../core/models/app-settings.model';
import { DonationButtonComponent } from '../../shared/components/donation-button/donation-button.component';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { ContactInfoService } from '../../shared/services/contact-info.service';

type InquiryField = 'name' | 'email' | 'phone' | 'message';
type InquiryStatus = 'idle' | 'success' | 'error';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeroComponent,
    DonationButtonComponent,
    SocialLinksComponent,
    TranslatePipe,
  ],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css'],
})
export class ContactComponent {
  readonly contactInfo = inject(ContactInfoService);
  readonly settings = inject(AppSettingsService);
  private readonly locale = inject(LocaleService);
  private readonly fb = inject(FormBuilder);
  private readonly sanitizer = inject(DomSanitizer);

  readonly submitted = signal(false);
  readonly status = signal<InquiryStatus>('idle');
  readonly showInquiryForm = computed(() => this.settings.features()['contactInquiryForm'] === true);
  readonly faqKeys = ['welcome', 'dress', 'langar', 'ceremonies'];
  readonly safeMapEmbedUrl = computed(() => {
    const addr = this.settings.contact();
    const query = encodeURIComponent(
      `${addr.street}, ${addr.city}, ${addr.state} ${addr.zip}`.trim()
    );
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`
    );
  });

  readonly inquiryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^[+()\d\s-]{7,}$/)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  readonly fields: InquiryField[] = ['name', 'email', 'phone', 'message'];

  roleLabel(member: ManagementMember): string {
    const key = `contact.roles.${this.toRoleKey(member.role)}`;
    const translated = this.locale.instant(key);
    return translated === key ? member.role : translated;
  }

  telHref(phone: string): string {
    const trimmed = phone.trim();
    const digits = trimmed.replace(/\D/g, '');
    return `tel:${trimmed.startsWith('+') ? '+' : ''}${digits}`;
  }

  isInvalid(field: InquiryField): boolean {
    const control = this.inquiryForm.controls[field];
    return (this.submitted() || control.touched) && control.invalid;
  }

  fieldError(field: InquiryField): string {
    const control = this.inquiryForm.controls[field];
    const fieldLabel = this.locale.instant(`forms.${field}`);

    if (control.hasError('required')) {
      return this.locale.instant('forms.required', { field: fieldLabel });
    }
    if (field === 'email') {
      return this.locale.instant('forms.invalidEmail');
    }
    if (field === 'phone') {
      return this.locale.instant('forms.invalidPhone');
    }
    return this.locale.instant('forms.required', { field: fieldLabel });
  }

  submitInquiry(): void {
    this.submitted.set(true);
    this.inquiryForm.markAllAsTouched();

    if (this.inquiryForm.invalid) {
      this.status.set('idle');
      this.focusFirstInvalidField();
      return;
    }

    this.status.set('success');
    this.inquiryForm.reset();
    this.submitted.set(false);
  }

  private focusFirstInvalidField(): void {
    for (const field of this.fields) {
      if (this.inquiryForm.controls[field].invalid) {
        const element = document.getElementById(`inquiry-${field}`);
        element?.focus();
        return;
      }
    }
  }

  private toRoleKey(role: string): string {
    const words = role
      .replace(/[^a-zA-Z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return words
      .map((word, index) =>
        index === 0 ? word.toLowerCase() : `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`
      )
      .join('');
  }
}
