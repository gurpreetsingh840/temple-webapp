import { Component } from '@angular/core';
import { CeremonyDetailLayoutComponent } from '../../shared/components/ceremony-detail-layout/ceremony-detail-layout.component';

@Component({
  selector: 'app-antim-ardas-ceremony',
  standalone: true,
  imports: [CeremonyDetailLayoutComponent],
  templateUrl: './antim-ardas-ceremony.component.html',
})
export class AntimArdasCeremonyComponent {
  readonly icon = 'M12 6v6m0 0v6m0-6h6m-6 0H6';
  readonly paragraphKeys = [
    'ceremony.antim.p1',
    'ceremony.antim.p2',
    'ceremony.antim.p3',
    'ceremony.antim.p4',
    'ceremony.antim.p5',
  ];
  readonly detailsKeys = [
    'services.details.antimFinal',
    'services.details.antimReading',
    'services.details.antimArdas',
  ];
  readonly bookingKeys = [
    'services.details.antimGuidance',
    'services.details.antimLangar',
    'services.details.antimSupport',
  ];
}
