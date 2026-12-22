import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { ContactInfoService } from '../../shared/services/contact-info.service';

@Component({
  selector: 'app-weekly-programs',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeroComponent, TranslatePipe],
  templateUrl: './weekly-programs.component.html',
  styleUrls: ['./weekly-programs.component.css'],
})
export class WeeklyProgramsComponent {
  readonly settings = inject(AppSettingsService);
  readonly contactInfo = inject(ContactInfoService);
  readonly locale = inject(LocaleService);

  readonly gradeKeys = ['preK', 'level1', 'level2', 'level3', 'level4', 'youth'] as const;
  readonly curriculumKeys = [
    'gurmukhi',
    'history',
    'kirtan',
    'nitnem',
    'gurmat',
    'culture',
  ] as const;
  readonly musicClassKeys = ['kirtan', 'tabla', 'harmonium'] as const;
  readonly musicClassIcons: Record<(typeof this.musicClassKeys)[number], string> = {
    kirtan: 'fa-music',
    tabla: 'fa-drum',
    harmonium: 'fa-keyboard',
  };
}
