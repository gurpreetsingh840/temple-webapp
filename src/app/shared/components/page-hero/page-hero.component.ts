import { Component, inject, input } from '@angular/core';
import { AppSettingsService } from '../../services/app-settings.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-page-hero',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <section class="page-hero" aria-labelledby="page-hero-title">
      <div class="page-hero-content">
        @if (icon()) {
          <div class="page-hero-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" focusable="false" aria-hidden="true">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                [attr.d]="icon()" />
            </svg>
          </div>
        }
        <p class="page-hero-eyebrow">
          {{ eyebrowKey() | translate: { temple: settings.temple().name } }}
        </p>
        <h1 id="page-hero-title">{{ title() }}</h1>
        @if (description()) {
          <p class="page-hero-description">{{ description() }}</p>
        }
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .page-hero {
        position: relative;
        overflow: hidden;
        border-bottom: 1px solid var(--border-color);
        background:
          radial-gradient(
            ellipse at 85% 20%,
            color-mix(in srgb, var(--accent-saffron-bright) 18%, transparent),
            transparent 34%
          ),
          var(--bg-subtle);
        padding: clamp(2.5rem, 6vw, 4.5rem) 1rem;
        text-align: center;
      }

      .page-hero::after {
        position: absolute;
        right: -3rem;
        bottom: -7rem;
        width: 18rem;
        height: 18rem;
        border: 1px solid color-mix(in srgb, var(--accent-saffron-bright) 30%, transparent);
        border-radius: 50%;
        content: '';
        pointer-events: none;
      }

      .page-hero-content {
        position: relative;
        z-index: 1;
        width: min(100%, 56rem);
        margin-inline: auto;
      }

      .page-hero-mark {
        display: inline-grid;
        width: 3rem;
        height: 3rem;
        margin-bottom: 1rem;
        place-items: center;
        border: 1px solid var(--border-color);
        border-radius: 50%;
        background: var(--bg-surface);
        color: var(--accent-saffron-strong);
      }

      .page-hero-mark svg {
        width: 1.5rem;
        height: 1.5rem;
      }

      .page-hero-eyebrow {
        margin: 0 0 0.6rem;
        color: var(--accent-saffron-strong);
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        color: var(--heading-color);
        font-family: var(--font-display);
        font-size: clamp(2.25rem, 5.3vw, 4rem);
        font-weight: 600;
        letter-spacing: -0.04em;
        line-height: 1.12;
      }

      .page-hero-description {
        max-width: 46rem;
        margin: 1rem auto 0;
        color: var(--text-secondary);
        font-size: clamp(1rem, 2vw, 1.12rem);
      }
    `,
  ],
})
export class PageHeroComponent {
  readonly settings = inject(AppSettingsService);

  title = input<string>('');
  description = input<string>('');
  icon = input<string>('');
  eyebrowKey = input<string>('meta.home.title');
}
