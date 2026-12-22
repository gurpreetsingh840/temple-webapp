import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { ContactInfoService } from '../../shared/services/contact-info.service';
import { FragmentFocusService } from '../../shared/services/fragment-focus.service';

interface ServiceCard {
  id: string;
  titleKey: string;
  descriptionKey: string;
  description2Key?: string;
  route: string;
  icon: string;
  detailsKeys: string[];
  bookingKeys: string[];
}

const BOOK_ICON =
  'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253';

@Component({
  selector: 'app-religious-services',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeroComponent, TranslatePipe],
  templateUrl: './religious-services.component.html',
  styleUrls: ['./religious-services.component.css'],
})
export class ReligiousServicesComponent implements OnInit {
  readonly settings = inject(AppSettingsService);
  readonly contactInfo = inject(ContactInfoService);
  private readonly locale = inject(LocaleService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fragmentFocus = inject(FragmentFocusService);

  readonly services: ServiceCard[] = [
    {
      id: 'akhand-path',
      titleKey: 'services.akhand.title',
      descriptionKey: 'services.akhand.description',
      description2Key: 'services.akhand.description2',
      route: '/services/akhand-path',
      icon: BOOK_ICON,
      detailsKeys: [
        'services.details.akhand48',
        'services.details.akhandComplete',
        'services.details.akhandRelay',
      ],
      bookingKeys: [
        'services.details.bookingAdvance',
        'services.details.bookingLangar',
        'services.details.bookingOccasions',
      ],
    },
    {
      id: 'sehaj-path',
      titleKey: 'services.sehaj.title',
      descriptionKey: 'services.sehaj.description',
      route: '/services/sehaj-path',
      icon: BOOK_ICON,
      detailsKeys: [
        'services.details.sehajFlexible',
        'services.details.sehajIndividual',
        'services.details.sehajPace',
      ],
      bookingKeys: [
        'services.details.sehajLocation',
        'services.details.sehajBhog',
        'services.details.sehajGuidance',
      ],
    },
    {
      id: 'sukhmani-sahib',
      titleKey: 'services.sukhmani.title',
      descriptionKey: 'services.sukhmani.description',
      route: '/services/sukhmani-sahib',
      icon: BOOK_ICON,
      detailsKeys: [
        'services.details.sukhmaniDuration',
        'services.details.sukhmaniAshtpadis',
        'services.details.sukhmaniPeace',
      ],
      bookingKeys: [
        'services.details.sukhmaniOccasions',
        'services.details.sukhmaniIndividual',
        'services.details.sukhmaniFlexible',
      ],
    },
    {
      id: 'anand-karaj',
      titleKey: 'services.anand.title',
      descriptionKey: 'services.anand.description',
      route: '/services/anand-karaj',
      icon:
        'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
      detailsKeys: [
        'services.details.anandTraditional',
        'services.details.anandLavan',
        'services.details.anandPresence',
      ],
      bookingKeys: [
        'services.details.anandBooking',
        'services.details.anandCounseling',
        'services.details.anandDocumentation',
      ],
    },
    {
      id: 'antim-ardas',
      titleKey: 'services.antim.title',
      descriptionKey: 'services.antim.description',
      route: '/services/antim-ardas-ceremony',
      icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
      detailsKeys: [
        'services.details.antimFinal',
        'services.details.antimReading',
        'services.details.antimArdas',
      ],
      bookingKeys: [
        'services.details.antimGuidance',
        'services.details.antimLangar',
        'services.details.antimSupport',
      ],
    },
  ];

  ngOnInit(): void {
    this.route.fragment
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(fragment => this.fragmentFocus.focus(fragment));
    this.destroyRef.onDestroy(() => this.fragmentFocus.cleanup());
  }

  readMoreAriaLabel(service: ServiceCard): string {
    return this.locale.instant('services.readMoreAbout', {
      service: this.locale.instant(service.titleKey),
    });
  }
}
