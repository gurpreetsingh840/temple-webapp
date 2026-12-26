import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocaleService } from '../../../core/i18n/locale.service';
import { AnalyticsService } from '../../services/analytics.service';
import { ContactInfoService } from '../../services/contact-info.service';
import { ContactInfoComponent } from './contact-info.component';

describe('ContactInfoComponent', () => {
  let fixture: ComponentFixture<ContactInfoComponent> | undefined;

  async function createComponent(phone: string): Promise<void> {
    const contactInfo = {
      address: {
        street: '123 Temple Road',
        city: 'Richmond',
        state: 'VA',
        zip: '23220',
      },
      phone,
      email: 'hello@example.org',
      hasPhoneNumber: (value: unknown) =>
        typeof value === 'string' && value.trim().length > 0,
      getTelHref: () => 'tel:8045550123',
      getMapsUrl: () => 'https://maps.example.test',
    };

    TestBed.configureTestingModule({
      imports: [ContactInfoComponent],
      providers: [
        { provide: ContactInfoService, useValue: contactInfo },
        { provide: LocaleService, useValue: { instant: () => 'Get Directions' } },
        { provide: AnalyticsService, useValue: { trackEvent: jasmine.createSpy('trackEvent') } },
      ],
    });

    fixture = TestBed.createComponent(ContactInfoComponent);
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    TestBed.resetTestingModule();
  });

  it('omits only the phone line when the phone is unavailable', async () => {
    await createComponent(' \t ');
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.fa-phone')).toBeNull();
    expect(root.querySelector('a[href^="tel:"]')).toBeNull();
    expect(root.textContent).toContain('123 Temple Road');
    expect(root.querySelector('a[href^="mailto:"]')?.textContent).toContain(
      'hello@example.org'
    );
    expect(root.querySelector('a[target="_blank"]')?.textContent).toContain('Get Directions');
  });

  it('renders the phone line when the phone is available', async () => {
    await createComponent('804-555-0123');
    const root = fixture!.nativeElement as HTMLElement;

    expect(root.querySelector('.fa-phone')).not.toBeNull();
    expect(root.querySelector('a[href="tel:8045550123"]')?.textContent).toContain(
      '804-555-0123'
    );
  });
});
