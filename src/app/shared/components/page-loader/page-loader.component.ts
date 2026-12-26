import { Component } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div
      class="loader-shell"
      role="status"
      aria-live="polite"
      [attr.aria-label]="'a11y.loadingContent' | translate">
      <div class="loader-mark" aria-hidden="true">
        <span class="loader-ring"></span>
        <img src="assets/khanda.svg" alt="" />
      </div>
      <p class="loader-text">
        {{ 'a11y.preparingSangat' | translate }}<span class="loader-dots" aria-hidden="true"></span>
      </p>
    </div>
  `,
  styles: [
    `
      .loader-shell {
        position: fixed;
        z-index: 50;
        inset: 0;
        display: grid;
        place-content: center;
        justify-items: center;
        gap: 1.1rem;
        background: color-mix(in srgb, var(--bg-primary) 88%, transparent);
        -webkit-backdrop-filter: blur(6px);
        backdrop-filter: blur(6px);
      }

      .loader-mark {
        position: relative;
        display: grid;
        width: 4.5rem;
        height: 4.5rem;
        place-items: center;
      }

      .loader-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: conic-gradient(
          from 0deg,
          transparent 0 55%,
          var(--accent-saffron-bright) 82%,
          var(--accent-saffron-strong)
        );
        -webkit-mask: radial-gradient(
          farthest-side,
          transparent calc(100% - 3px),
          var(--mask-opaque) calc(100% - 2px)
        );
        mask: radial-gradient(
          farthest-side,
          transparent calc(100% - 3px),
          var(--mask-opaque) calc(100% - 2px)
        );
        animation: loader-spin 1.1s linear infinite;
      }

      .loader-mark img {
        width: 2.4rem;
        height: 2.4rem;
        animation: loader-breathe 2s ease-in-out infinite;
      }

      .loader-text {
        margin: 0;
        color: var(--text-secondary);
        font-size: 0.82rem;
        font-weight: 600;
        letter-spacing: 0.04em;
      }

      .loader-dots::after {
        content: '';
        animation: loader-dots 1.4s steps(4, end) infinite;
      }

      @keyframes loader-spin {
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes loader-breathe {
        0%,
        100% {
          opacity: 0.72;
          transform: scale(0.94);
        }
        50% {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes loader-dots {
        0% {
          content: '';
        }
        25% {
          content: '.';
        }
        50% {
          content: '..';
        }
        75% {
          content: '...';
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .loader-ring,
        .loader-mark img,
        .loader-dots::after {
          animation: none;
        }
      }
    `,
  ],
})
export class PageLoaderComponent {}
