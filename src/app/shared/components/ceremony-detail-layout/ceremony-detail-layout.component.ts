import { Component, DestroyRef, OnInit, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LocaleService } from '../../../core/i18n/locale.service';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { FragmentFocusService } from '../../services/fragment-focus.service';
import { PageHeroComponent } from '../page-hero/page-hero.component';

@Component({
  selector: 'app-ceremony-detail-layout',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, TranslatePipe],
  templateUrl: './ceremony-detail-layout.component.html',
  styleUrls: ['./ceremony-detail-layout.component.css'],
})
export class CeremonyDetailLayoutComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fragmentFocus = inject(FragmentFocusService);
  private readonly locale = inject(LocaleService);

  readonly titleKey = input<string>('');
  readonly heroDescriptionKey = input<string>('');
  readonly quoteKey = input<string>('');
  readonly paragraphKeys = input<string[]>([]);
  readonly detailsKeys = input<string[]>([]);
  readonly bookingKeys = input<string[]>([]);
  readonly inquiryBodyKey = input<string>('');
  readonly eyebrowKey = input<string>('nav.services');
  readonly sectionLabelKey = input<string>('services.sectionLabel');
  readonly icon = input<string>(
    'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'
  );

  inquiryBodyText(): string {
    const title = this.locale.instant(this.titleKey());
    return this.locale.instant(this.inquiryBodyKey(), { service: title });
  }

  ngOnInit(): void {
    this.route.fragment
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(fragment => this.fragmentFocus.focus(fragment));
    this.destroyRef.onDestroy(() => this.fragmentFocus.cleanup());
  }
}
