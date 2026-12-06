import { Injectable, signal } from '@angular/core';

export type TextSize = 'small' | 'normal' | 'large';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly darkMode = signal(false);
  readonly textSize = signal<TextSize>('normal');
  private hasSavedTheme = false;

  constructor() {
    const savedTheme = window.localStorage.getItem('darkMode');
    this.hasSavedTheme = savedTheme !== null;
    this.darkMode.set(
      savedTheme === null
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : savedTheme === 'true' || savedTheme === '"true"'
    );

    const savedTextSize = window.localStorage.getItem('textSize');
    if (savedTextSize === 'small' || savedTextSize === 'large') {
      this.textSize.set(savedTextSize);
    }

    this.applyTheme();
    this.applyTextSize();

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
      if (!this.hasSavedTheme) {
        this.darkMode.set(event.matches);
        this.applyTheme();
      }
    });
  }

  toggleTheme(): void {
    this.darkMode.update(value => !value);
    this.hasSavedTheme = true;
    window.localStorage.setItem('darkMode', JSON.stringify(this.darkMode()));
    this.applyTheme();
  }

  setTextSize(size: TextSize): void {
    this.textSize.set(size);
    window.localStorage.setItem('textSize', size);
    this.applyTextSize();
  }

  private applyTheme(): void {
    const theme = this.darkMode() ? 'dark' : 'light';
    document.documentElement.dataset['theme'] = theme;
    document.documentElement.classList.toggle('dark', this.darkMode());
    document.documentElement.style.colorScheme = theme;
  }

  private applyTextSize(): void {
    const fontSizes: Record<TextSize, string> = {
      small: '90%',
      normal: '100%',
      large: '112.5%'
    };
    document.documentElement.style.fontSize = fontSizes[this.textSize()];
  }
}
