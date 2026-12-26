import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="not-found page-container" aria-labelledby="not-found-title">
      <div class="not-found-inner">
        <p class="section-eyebrow" aria-hidden="true">404</p>
        <h1 id="not-found-title" class="heading-1">{{ 'notFound.title' | translate }}</h1>
        <p class="text-body">{{ 'notFound.description' | translate }}</p>
        <div class="not-found-actions">
          <a routerLink="/" class="btn-primary">{{ 'notFound.backHome' | translate }}</a>
          <a routerLink="/contact" class="btn-outline">{{ 'notFound.contact' | translate }}</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        background: var(--bg-primary);
      }

      .not-found-inner {
        display: grid;
        width: min(100%, 42rem);
        justify-items: center;
        margin-inline: auto;
        padding-block: clamp(3rem, 10vw, 7rem);
        text-align: center;
      }

      .not-found-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.8rem;
        margin-top: 1.5rem;
      }
    `,
  ],
})
export class NotFoundComponent {}
