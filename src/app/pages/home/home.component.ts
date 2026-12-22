import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { AnalyticsEvent } from '../../shared/enums/analytics-events.enum';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { AnalyticsService } from '../../shared/services/analytics.service';
import { ContactInfoService } from '../../shared/services/contact-info.service';
import {
  EventData,
  EventsService,
  SpecificEventCategory,
  classifyEventCategory,
  stripNanakshahiParenthetical,
} from '../events/events.service';

interface UpcomingEvent {
  id: number;
  title: string;
  date: string;
  month: string;
  day: string;
  category: SpecificEventCategory;
  relative: string;
}

interface VisitEssential {
  titleKey: string;
  textKey: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective, TranslatePipe],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  readonly contact = inject(ContactInfoService);
  readonly settings = inject(AppSettingsService);
  private readonly eventsService = inject(EventsService);
  private readonly analytics = inject(AnalyticsService);
  private readonly locale = inject(LocaleService);
  private readonly destroyRef = inject(DestroyRef);

  readonly upcomingEvents = signal<UpcomingEvent[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal(false);
  readonly marqueePaused = signal(false);

  readonly visitEssentials: VisitEssential[] = [
    {
      titleKey: 'home.essentials.coverTitle',
      textKey: 'home.essentials.coverText',
      icon: 'M6 20v-7a6 6 0 0 1 12 0v7M9 20v-6a3 3 0 0 1 6 0v6',
    },
    {
      titleKey: 'home.essentials.shoesTitle',
      textKey: 'home.essentials.shoesText',
      icon: 'M4 17h7l3-3 4 1a2 2 0 0 1 2 2v2H4v-2Zm0 0V9m3 8v-4',
    },
    {
      titleKey: 'home.essentials.langarTitle',
      textKey: 'home.essentials.langarText',
      icon: 'M4 11h16M6 11a6 6 0 0 0 12 0M9 7c0-1 1-1 1-2s-1-1-1-2M13 7c0-1 1-1 1-2s-1-1-1-2',
    },
    {
      titleKey: 'home.essentials.welcomeTitle',
      textKey: 'home.essentials.welcomeText',
      icon: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17 8a3 3 0 0 1 0 6M21 19v-1a4 4 0 0 0-3-3.9',
    },
  ];

  readonly moments = Array.from({ length: 12 }, (_, index) => ({
    src: `assets/images/thumbs/moment-${String(index + 1).padStart(2, '0')}.webp`,
  }));

  ngOnInit(): void {
    this.eventsService
      .getEvents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ events }) => {
          this.upcomingEvents.set(this.buildUpcomingEvents(events ?? []));
          this.isLoading.set(false);
          this.loadError.set(false);
        },
        error: () => {
          this.upcomingEvents.set([]);
          this.isLoading.set(false);
          this.loadError.set(true);
        },
      });
  }

  scheduleTime(id: string): string {
    return (
      this.settings.schedules().sundayDeewan.find(entry => entry.id === id)?.time ?? ''
    );
  }

  categoryLabelKey(event: UpcomingEvent): string {
    return `events.categories.${event.category}`;
  }

  marqueeToggleLabelKey(): string {
    return this.marqueePaused() ? 'a11y.playMarquee' : 'a11y.pauseMarquee';
  }

  toggleMarquee(): void {
    this.marqueePaused.update(paused => !paused);
  }

  trackDirections(): void {
    this.analytics.trackEvent(AnalyticsEvent.GET_DIRECTIONS, { location: 'home' });
  }

  private buildUpcomingEvents(events: EventData[]): UpcomingEvent[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .map(event => ({ event, date: this.parseDate(event.date) }))
      .filter(({ date }) => !Number.isNaN(date.getTime()) && date >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 3)
      .map(({ event, date }) => ({
        id: event.id,
        title: this.cleanEventTitle(event.name),
        date: event.date,
        month: this.locale.formatDate(date, { month: 'short' }),
        day: this.locale.formatDate(date, { day: '2-digit' }),
        category: classifyEventCategory(event.name),
        relative: this.relativeDayLabel(date, today),
      }));
  }

  private parseDate(dateString: string): Date {
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateString ?? '');
    if (isoMatch) {
      return new Date(
        Number(isoMatch[1]),
        Number(isoMatch[2]) - 1,
        Number(isoMatch[3])
      );
    }
    return new Date(dateString);
  }

  private cleanEventTitle(name: string): string {
    return stripNanakshahiParenthetical(name).replace(/\s+/g, ' ').trim();
  }

  private relativeDayLabel(date: Date, today: Date): string {
    const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);

    if (days === 0) {
      return this.locale.instant('home.relative.today');
    }
    if (days === 1) {
      return this.locale.instant('home.relative.tomorrow');
    }
    if (days < 7) {
      return this.locale.instant('home.relative.inDays', { days });
    }
    return this.locale.formatDate(date, { weekday: 'long' });
  }
}
