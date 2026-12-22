import { Component } from '@angular/core';
import { CeremonyDetailLayoutComponent } from '../../shared/components/ceremony-detail-layout/ceremony-detail-layout.component';

@Component({
  selector: 'app-sukhmani-sahib',
  standalone: true,
  imports: [CeremonyDetailLayoutComponent],
  templateUrl: './sukhmani-sahib.component.html',
})
export class SukhmaniSahibComponent {
  readonly icon =
    'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253';
  readonly paragraphKeys = [
    'ceremony.sukhmani.p1',
    'ceremony.sukhmani.p2',
    'ceremony.sukhmani.p3',
    'ceremony.sukhmani.p4',
    'ceremony.sukhmani.p5',
  ];
  readonly detailsKeys = [
    'services.details.sukhmaniDuration',
    'services.details.sukhmaniAshtpadis',
    'services.details.sukhmaniPeace',
  ];
  readonly bookingKeys = [
    'services.details.sukhmaniOccasions',
    'services.details.sukhmaniIndividual',
    'services.details.sukhmaniFlexible',
  ];
}
