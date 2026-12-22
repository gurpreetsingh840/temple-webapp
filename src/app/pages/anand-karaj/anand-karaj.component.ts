import { Component } from '@angular/core';
import { CeremonyDetailLayoutComponent } from '../../shared/components/ceremony-detail-layout/ceremony-detail-layout.component';

@Component({
  selector: 'app-anand-karaj',
  standalone: true,
  imports: [CeremonyDetailLayoutComponent],
  templateUrl: './anand-karaj.component.html',
})
export class AnandKarajComponent {
  readonly icon =
    'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z';
  readonly paragraphKeys = [
    'ceremony.anand.p1',
    'ceremony.anand.p2',
    'ceremony.anand.p3',
    'ceremony.anand.p4',
    'ceremony.anand.p5',
  ];
  readonly detailsKeys = [
    'services.details.anandTraditional',
    'services.details.anandLavan',
    'services.details.anandPresence',
  ];
  readonly bookingKeys = [
    'services.details.anandBooking',
    'services.details.anandCounseling',
    'services.details.anandDocumentation',
  ];
}
