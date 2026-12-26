import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../../services/app-settings.service';
import { ContactInfoComponent } from '../contact-info/contact-info.component';
import { DonationButtonComponent } from '../donation-button/donation-button.component';
import { SocialLinksComponent } from '../social-links/social-links.component';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    RouterLink,
    ContactInfoComponent,
    DonationButtonComponent,
    SocialLinksComponent,
    TranslatePipe,
  ],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent {
  readonly settings = inject(AppSettingsService);
  readonly currentYear = new Date().getFullYear();
}
