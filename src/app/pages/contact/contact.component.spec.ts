import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { LOCALE_LOADER, LocaleLoader } from '../../core/i18n/locale-loader';
import { LocaleService } from '../../core/i18n/locale.service';
import { DEFAULT_APP_SETTINGS } from '../../core/models/app-settings.model';
import { AnalyticsService } from '../../shared/services/analytics.service';
import { ContactComponent } from './contact.component';

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    meta: { home: { title: 'Home' } },
    a11y: { opensInNewTab: '(opens in new tab)' },
    contact: {
      heroTitle: 'Contact Us',
      heroDescription: 'Get in touch with {{temple}}.',
      sectionLabel: 'Contact {{temple}}',
      infoTitle: 'Contact Information',
      addressTitle: 'Address',
      phoneTitle: 'Phone',
      emailTitle: 'Email',
      directions: 'Get Directions',
      quickLinksTitle: 'Quick Links',
      aboutLink: 'About Us',
      religiousLink: 'Religious Services',
      weeklyLink: 'Weekly Programs',
      managementTitle: 'Management & Sevadars',
      socialTitle: 'Connect With Us',
      inquiryTitle: 'Send Us a Message',
      inquiryIntro: 'Share your question or request.',
      roles: { sewadarInChief: 'Sewadar-in-Chief', headGranthi: 'Head Granthi', ragi: 'Ragi' },
      nameLabel: 'Name',
      namePlaceholder: 'Your full name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'Phone (optional)',
      phonePlaceholder: '804-555-0123',
      messageLabel: 'Message',
      messagePlaceholder: 'How can we help?',
      submit: 'Send message',
      success: 'Thank you - your message has been recorded.',
      error: 'Your message could not be sent.',
      hoursFaqTitle: 'Gurdwara Hours & Visitor Guide',
      hoursHeading: 'Sunday Diwan & Program Hours',
      hoursNote: 'Call ahead for weekday visits.',
      fullScheduleLink: 'View full Sunday schedule',
      faqHeading: 'Frequently Asked Questions',
      faqItems: {
        welcome: { question: 'Is everyone welcome?', answer: 'Yes.' },
        dress: { question: 'What should I wear?', answer: 'Modest clothing.' },
        langar: { question: 'Is Langar free?', answer: 'Yes.' },
        ceremonies: { question: 'How do I schedule?', answer: 'Call or email us.' },
      },
      mapHeading: 'Location & Map',
      mapTitle: 'Map showing {{temple}} location',
      mapDirections: 'Open in Google Maps',
    },
    forms: {
      required: '{{field}} is required.',
      invalidEmail: 'Enter a valid email address.',
      invalidPhone: 'Enter a valid phone number.',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      message: 'Message',
    },
    donation: {
      contact: { title: 'Make a Contribution', description: 'Support our services.' },
      contactMessage: 'Please contact our management team.',
      contactManagement: 'Contact Management',
      donateNow: 'Donate Now',
    },
  }),
};

describe('ContactComponent', () => {
  let fixture: ComponentFixture<ContactComponent> | undefined;

  async function createComponent(
    features?: Record<string, boolean>,
    contactPhone = DEFAULT_APP_SETTINGS.contact.phone,
    management = DEFAULT_APP_SETTINGS.management
  ): Promise<void> {
    const dataSource: SettingsDataSource = {
      loadSettings: jasmine
        .createSpy('loadSettings')
        .and.resolveTo({
          ...(features ? { features } : {}),
          contact: { ...DEFAULT_APP_SETTINGS.contact, phone: contactPhone },
          management,
        }),
    };

    TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [
        provideRouter([]),
        { provide: AnalyticsService, useValue: { trackEvent: jasmine.createSpy('trackEvent') } },
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LOCALE_LOADER, useValue: localeLoader },
      ],
    });

    await Promise.all([
      TestBed.inject(LocaleService).loadLocale('en'),
      TestBed.inject(AppSettingsService).loadSettings(),
    ]);
    fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    TestBed.resetTestingModule();
  });

  it('hides the inquiry form by default while keeping contact details rendered', async () => {
    await createComponent();
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.contact-form-card')).toBeNull();
    expect(root.querySelector('form')).toBeNull();
    expect(root.textContent).not.toContain('Send Us a Message');
    expect(root.querySelector('a[href^="tel:"]')).not.toBeNull();
    expect(root.querySelector('a[href^="mailto:"]')).not.toBeNull();
  });

  it('renders the inquiry form when the contactInquiryForm feature flag is enabled', async () => {
    await createComponent({ contactInquiryForm: true });
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.contact-form-card')).not.toBeNull();
    expect(root.querySelector('form')).not.toBeNull();
    expect(root.textContent).toContain('Send Us a Message');
  });

  it('marks invalid fields, links errors with aria-describedby, and focuses the first invalid field', async () => {
    await createComponent({ contactInquiryForm: true });
    const component = fixture!.componentInstance;
    const root = fixture!.nativeElement as HTMLElement;
    const form = root.querySelector<HTMLFormElement>('form')!;
    form.dispatchEvent(new Event('submit'));
    fixture!.detectChanges();

    const nameInput = root.querySelector<HTMLInputElement>('#inquiry-name')!;
    const emailInput = root.querySelector<HTMLInputElement>('#inquiry-email')!;
    const messageInput = root.querySelector<HTMLTextAreaElement>('#inquiry-message')!;
    const phoneInput = root.querySelector<HTMLInputElement>('#inquiry-phone')!;

    expect(component.inquiryForm.invalid).toBe(true);
    expect(nameInput.getAttribute('aria-invalid')).toBe('true');
    expect(nameInput.getAttribute('aria-describedby')).toBe('inquiry-name-error');
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(messageInput.getAttribute('aria-invalid')).toBe('true');
    expect(phoneInput.getAttribute('aria-invalid')).toBeNull();
    expect(root.querySelector('#inquiry-name-error')!.textContent).toContain(
      'Name is required.'
    );
    expect(root.querySelector('#inquiry-email-error')!.textContent).toContain(
      'Email is required.'
    );
    expect(document.activeElement).toBe(nameInput);
  });

  it('shows a localized success status and resets the form when valid', async () => {
    await createComponent({ contactInquiryForm: true });
    const component = fixture!.componentInstance;
    component.inquiryForm.setValue({
      name: 'Harpreet Kaur',
      email: 'harpreet@example.org',
      phone: '804-555-0123',
      message: 'I would like to learn more about the religious services.',
    });
    fixture!.detectChanges();

    component.submitInquiry();
    fixture!.detectChanges();

    const status = fixture!.nativeElement.querySelector('.form-status--success');
    expect(status).not.toBeNull();
    expect(status.getAttribute('role')).toBe('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('Thank you - your message has been recorded.');
    expect(component.inquiryForm.controls.name.value).toBe('');
    expect(component.inquiryForm.controls.email.value).toBe('');
    expect(component.inquiryForm.controls.message.value).toBe('');
  });

  it('normalizes management phone links and derives contact details from settings', async () => {
    const management = [
      { ...DEFAULT_APP_SETTINGS.management[0], phone: '(804) 292-1546' },
      ...DEFAULT_APP_SETTINGS.management.slice(1),
    ];
    await createComponent(undefined, undefined, management);
    const component = fixture!.componentInstance;
    expect(component.telHref('(804) 292-1546')).toBe('tel:8042921546');
    expect(
      fixture!.nativeElement.querySelector('.contact-management-grid a[href="tel:8042921546"]')
    ).not.toBeNull();
    expect(fixture!.nativeElement.querySelector('a[href^="mailto:"]')).not.toBeNull();
  });

  it('omits unavailable contact and management phones while retaining directory details', async () => {
    await createComponent(undefined, ' \t ');
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.contact-details .fa-phone')).toBeNull();
    expect(root.querySelector('.contact-details a[href^="tel:"]')).toBeNull();
    expect(root.querySelector('.contact-management-grid .fa-phone')).toBeNull();
    expect(root.querySelector('.contact-management-grid a[href^="tel:"]')).toBeNull();
    expect(root.querySelector('.contact-management-grid')?.textContent).toContain(
      'Surinder Singh'
    );
    expect(root.querySelector('.contact-management-grid')?.textContent).toContain(
      'Sewadar-in-Chief'
    );
    expect(root.querySelector('a[href^="mailto:"]')).not.toBeNull();
  });

  it('shows a format error for an invalid email address', async () => {
    await createComponent({ contactInquiryForm: true });
    const component = fixture!.componentInstance;
    component.inquiryForm.setValue({
      name: 'Harpreet Kaur',
      email: 'not-an-email',
      phone: '',
      message: 'A valid message with enough characters.',
    });
    component.submitInquiry();
    fixture!.detectChanges();

    const root = fixture!.nativeElement as HTMLElement;
    const emailInput = root.querySelector<HTMLInputElement>('#inquiry-email')!;
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(emailInput.getAttribute('aria-describedby')).toBe('inquiry-email-error');
    expect(root.querySelector('#inquiry-email-error')!.textContent).toContain(
      'Enter a valid email address.'
    );
    expect(document.activeElement).toBe(emailInput);
  });

  it('renders Sunday hours, accessible FAQ disclosures, and lazy-loaded map embed', async () => {
    await createComponent();
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.textContent).toContain('Gurdwara Hours & Visitor Guide');
    expect(root.querySelectorAll('details.faq-item').length).toBe(4);

    const iframe = root.querySelector<HTMLIFrameElement>('iframe.map-embed');
    expect(iframe).not.toBeNull();
    expect(iframe!.getAttribute('loading')).toBe('lazy');
    expect(iframe!.getAttribute('title')).toContain('Gurudwara Singh Sabha Richmond VA');
    expect(root.querySelector('.map-directions')?.textContent).toContain('(opens in new tab)');
  });
});
