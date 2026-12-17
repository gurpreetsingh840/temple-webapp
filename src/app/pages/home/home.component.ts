import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { AnalyticsEvent } from '../../shared/enums/analytics-events.enum';
import { AnalyticsService } from '../../shared/services/analytics.service ';
import { ContactInfoService } from '../../shared/services/contact-info.service';
import { EventData, EventsService } from '../events/events.service';

interface UpcomingEvent {
  id: number;
  title: string;
  date: string;
  month: string;
  day: string;
  category: string;
  relative: string;
}

interface VisitEssential {
  title: string;
  text: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  readonly contact = inject(ContactInfoService);
  private readonly eventsService = inject(EventsService);
  private readonly analytics = inject(AnalyticsService);

  readonly upcomingEvents = signal<UpcomingEvent[]>([]);

  readonly visitEssentials: VisitEssential[] = [
    {
      title: 'Cover your head',
      text: 'Scarves are provided at the entrance for every guest.',
      icon: 'M6 20v-7a6 6 0 0 1 12 0v7M9 20v-6a3 3 0 0 1 6 0v6'
    },
    {
      title: 'Remove your shoes',
      text: 'Leave shoes at the rack and wash your hands before entering.',
      icon: 'M4 17h7l3-3 4 1a2 2 0 0 1 2 2v2H4v-2Zm0 0V9m3 8v-4'
    },
    {
      title: 'Share in langar',
      text: 'A free community meal is served to everyone after Ardas.',
      icon: 'M4 11h16M6 11a6 6 0 0 0 12 0M9 7c0-1 1-1 1-2s-1-1-1-2M13 7c0-1 1-1 1-2s-1-1-1-2'
    },
    {
      title: 'Everyone is welcome',
      text: 'People of all faiths and backgrounds are always welcome here.',
      icon: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17 8a3 3 0 0 1 0 6M21 19v-1a4 4 0 0 0-3-3.9'
    }
  ];

  readonly moments = Array.from({ length: 12 }, (_, index) => ({
    src: `assets/images/thumbs/moment-${String(index + 1).padStart(2, '0')}.webp`,
    alt: `A moment from the sangat at Gurudwara Singh Sabha Richmond`
  }));

  ngOnInit(): void {
    this.eventsService.getEvents().subscribe({
      next: ({ events }) => this.upcomingEvents.set(this.buildUpcomingEvents(events)),
      error: () => this.upcomingEvents.set([])
    });
  }

  eventCategory(name: string): string {
    if (/\bsangrand\b|\bmasya\b|\bpuranmashi\b/i.test(name)) {
      return 'Sangrand';
    }
    if (/\bgurpurab\b|\bshaheedi\b|\bjanamdin\b|\bparkash\b/i.test(name)) {
      return 'Gurpurab';
    }
    return 'Community';
  }

  trackDirections(): void {
    this.analytics.trackEvent(AnalyticsEvent.GET_DIRECTIONS, { location: 'home' });
  }

  private buildUpcomingEvents(events: EventData[]): UpcomingEvent[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .map(event => ({ event, date: new Date(`${event.date}T00:00:00`) }))
      .filter(({ date }) => !Number.isNaN(date.getTime()) && date >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 3)
      .map(({ event, date }) => ({
        id: event.id,
        title: this.cleanEventTitle(event.name),
        date: event.date,
        month: date.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
        day: date.getDate().toString().padStart(2, '0'),
        category: this.eventCategory(event.name),
        relative: this.relativeDayLabel(date, today)
      }));
  }

  private cleanEventTitle(name: string): string {
    return name
      .replace(/\s*\([^)]*\)\s*$/, '')
      .replace(/\s+([,.;])/g, '$1')
      .trim();
  }

  private relativeDayLabel(date: Date, today: Date): string {
    const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);

    if (days === 0) {
      return 'Today';
    }
    if (days === 1) {
      return 'Tomorrow';
    }
    if (days < 7) {
      return `In ${days} days`;
    }
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
}
