import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DonationButtonComponent } from '../../shared/components/donation-button/donation-button.component';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';
import { ContactInfoService } from '../../shared/services/contact-info.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    RouterLink,
    PageHeroComponent,
    DonationButtonComponent,
    SocialLinksComponent
  ],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  constructor(public contactInfo: ContactInfoService) { }
}