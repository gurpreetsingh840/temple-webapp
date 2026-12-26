import { Component, inject } from '@angular/core';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [PageHeroComponent, SocialLinksComponent, TranslatePipe],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css'],
})
export class AboutComponent {
  readonly settings = inject(AppSettingsService);
}
