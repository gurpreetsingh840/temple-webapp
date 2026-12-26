import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../../core/i18n/locale.service';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { Banner, BannerService } from '../../services/banner.service';

@Component({
  selector: 'app-banner',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.css'],
})
export class BannerComponent implements OnInit {
  private readonly bannerService = inject(BannerService);
  private readonly locale = inject(LocaleService);
  private readonly destroyRef = inject(DestroyRef);

  readonly banners = signal<Banner[]>([]);

  ngOnInit(): void {
    this.bannerService
      .getBanners()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(banners => this.banners.set(banners));
  }

  messageFor(banner: Banner): string {
    return banner.messageKey ? this.locale.instant(banner.messageKey) : banner.message;
  }

  dismissBanner(bannerId: string): void {
    this.bannerService.dismissBanner(bannerId);
    this.banners.update(banners => banners.filter(b => b.id !== bannerId));
  }
}
