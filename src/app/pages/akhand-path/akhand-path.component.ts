import { Component } from '@angular/core';
import { CeremonyDetailLayoutComponent } from '../../shared/components/ceremony-detail-layout/ceremony-detail-layout.component';

@Component({
  selector: 'app-akhand-path',
  standalone: true,
  imports: [CeremonyDetailLayoutComponent],
  templateUrl: './akhand-path.component.html',
})
export class AkhandPathComponent {
  readonly icon =
    'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253';
  readonly paragraphKeys = [
    'ceremony.akhand.p1',
    'ceremony.akhand.p2',
    'ceremony.akhand.p3',
    'ceremony.akhand.p4',
    'ceremony.akhand.p5',
    'ceremony.akhand.p6',
  ];
  readonly detailsKeys = [
    'services.details.akhand48',
    'services.details.akhandComplete',
    'services.details.akhandRelay',
  ];
  readonly bookingKeys = [
    'services.details.bookingAdvance',
    'services.details.bookingLangar',
    'services.details.bookingOccasions',
  ];
}
