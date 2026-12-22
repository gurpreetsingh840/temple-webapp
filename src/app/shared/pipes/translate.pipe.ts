import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocaleService, TranslateParams } from '../../core/i18n/locale.service';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly locale = inject(LocaleService);

  transform(key: string, params?: TranslateParams): string {
    return this.locale.instant(key, params);
  }
}
