import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { ContactInfoService } from '../../shared/services/contact-info.service';

export interface Events {
  events: EventData[];
}

export interface EventData {
  id: number;
  name: string;
  date: string;
  showDateVariationWarning?: boolean;
  desc: string;
  timeFrom?: string;
  timeTo?: string;
  location?: string;
  isExpanded?: boolean;
}

export interface GroupedEvents {
  [key: string]: EventData[];
}

export type EventCategory = 'all' | 'gurpurabs' | 'sangrandMasya' | 'community';
export type SpecificEventCategory = Exclude<EventCategory, 'all'>;

export interface CalendarLinks {
  google: string;
  outlook: string;
  ical: string;
  filename: string;
}

interface ParsedTime {
  hours: number;
  minutes: number;
}

interface WindowMonth {
  year: number;
  monthIndex: number;
  key: string;
}

export function classifyEventCategory(name: string): SpecificEventCategory {
  if (/\bsangrand\b|\bmasya\b|\bpuranmashi\b/i.test(name)) {
    return 'sangrandMasya';
  }
  if (/\bgurpurab\b|\bshaheedi\b|\bjanamdin\b|\bparkash\b/i.test(name)) {
    return 'gurpurabs';
  }
  return 'community';
}

export function stripNanakshahiParenthetical(name: string): string {
  return name.replace(/\s*\(\d{1,2}\s+[A-Za-z]+\s+\d{3}\)\s*$/, '').trim();
}

export function extractNanakshahiDate(name: string): string | undefined {
  return name.match(/\((\d{1,2}\s+[A-Za-z]+\s+\d{3})\)/)?.[1];
}

@Injectable({
  providedIn: 'root',
})
export class EventsService {
  private readonly http = inject(HttpClient);
  private readonly settings = inject(AppSettingsService);
  private readonly locale = inject(LocaleService);
  private readonly contactInfo = inject(ContactInfoService);
  private readonly eventsUrl = 'assets/data/events.json';

  getEvents(): Observable<Events> {
    return this.http.get<Events>(this.eventsUrl);
  }

  getGroupedEvents(): Observable<{ groupedEvents: GroupedEvents; displayedMonths: string[] }> {
    return this.getEvents().pipe(
      map(events => this.groupEventsByMonth(events?.events ?? []))
    );
  }

  getCurrentMonth(): string {
    return this.formatMonth(new Date());
  }

  getMonthFromDate(dateString: string): string {
    const date = this.parseDate(dateString);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return new Intl.DateTimeFormat(this.locale.locale(), { month: 'short' }).format(date);
  }

  getDayFromDate(dateString: string): string {
    const date = this.parseDate(dateString);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return date.getDate().toString().padStart(2, '0');
  }

  getYearFromDate(dateString: string): string {
    const date = this.parseDate(dateString);
    if (Number.isNaN(date.getTime())) {
      return dateString.slice(0, 4);
    }
    return date.getFullYear().toString();
  }

  getEventCategory(event: EventData): SpecificEventCategory {
    return classifyEventCategory(event.name);
  }

  getNanakshahiDate(event: EventData): string | undefined {
    return extractNanakshahiDate(event.name);
  }

  getEventLocation(event: EventData): string {
    const location = event.location?.trim();
    return location || this.contactInfo.getFullAddress();
  }

  formatTimeRange(timeFrom?: string, timeTo?: string): string {
    const from = timeFrom ? this.format12Hour(timeFrom) : '';
    const to = timeTo ? this.format12Hour(timeTo) : '';

    if (from && to) {
      return this.locale.instant('events.timeRange', { from, to });
    }
    if (to) {
      return this.locale.instant('events.until', { time: to });
    }
    return from;
  }

  generateCalendarLinks(event: EventData): CalendarLinks {
    const eventDate = this.parseDate(event.date);
    const startTime = this.parseTime(event.timeFrom);
    const endTime = this.parseTime(event.timeTo);
    const isTimed = Boolean(startTime || endTime);
    const location = this.getEventLocation(event);

    const start = new Date(eventDate);
    let end: Date;

    if (isTimed) {
      if (startTime) {
        start.setHours(startTime.hours, startTime.minutes, 0, 0);
      } else {
        start.setHours(0, 0, 0, 0);
      }

      end = new Date(eventDate);
      if (endTime) {
        end.setHours(endTime.hours, endTime.minutes, 0, 0);
      } else {
        end = new Date(start.getTime() + 60 * 60 * 1000);
      }
    } else {
      start.setHours(0, 0, 0, 0);
      end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
    }

    const googleDates = isTimed
      ? `${this.formatUtc(start)}/${this.formatUtc(end)}`
      : `${this.formatDateOnly(start)}/${this.formatDateOnly(end)}`;

    const google =
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(event.name)}` +
      `&dates=${googleDates}` +
      `&details=${encodeURIComponent(event.desc)}` +
      (location ? `&location=${encodeURIComponent(location)}` : '');

    const outlookParts = [
      `subject=${encodeURIComponent(event.name)}`,
      isTimed
        ? `startdt=${encodeURIComponent(start.toISOString())}&enddt=${encodeURIComponent(end.toISOString())}`
        : `startdt=${this.formatDateDashed(start)}&enddt=${this.formatDateDashed(end)}&allday=true`,
      `body=${encodeURIComponent(event.desc)}`,
    ];
    if (location) {
      outlookParts.push(`location=${encodeURIComponent(location)}`);
    }
    const outlook = `https://outlook.live.com/calendar/0/deeplink/compose?${outlookParts.join('&')}`;

    const organizer = this.settings.temple().shortName || this.settings.temple().name;
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//${escapeIcsText(organizer)}//Events//EN`,
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:event-${event.id}@gurudwarasahib`,
      `DTSTAMP:${this.formatUtc(new Date())}`,
      `SUMMARY:${escapeIcsText(event.name)}`,
      isTimed
        ? `DTSTART:${this.formatUtc(start)}`
        : `DTSTART;VALUE=DATE:${this.formatDateOnly(start)}`,
      isTimed
        ? `DTEND:${this.formatUtc(end)}`
        : `DTEND;VALUE=DATE:${this.formatDateOnly(end)}`,
      `DESCRIPTION:${escapeIcsText(event.desc)}`,
    ];
    if (location.trim()) {
      icsLines.push(`LOCATION:${escapeIcsText(location)}`);
    }
    icsLines.push('END:VEVENT', 'END:VCALENDAR');

    const ics = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsLines.join('\r\n'))}`;
    const slug =
      event.name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .slice(0, 48) || 'event';

    return {
      google,
      outlook,
      ical: ics,
      filename: `event-${event.id}-${slug}.ics`,
    };
  }

  private groupEventsByMonth(events: EventData[]): {
    groupedEvents: GroupedEvents;
    displayedMonths: string[];
  } {
    const now = new Date();
    const windowMonths: WindowMonth[] = [-1, 0, 1].map(offset => {
      const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      return {
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
        key: this.formatMonth(date),
      };
    });

    const groupedEvents: GroupedEvents = {};
    for (const event of events) {
      const eventDate = this.parseDate(event.date);
      if (Number.isNaN(eventDate.getTime())) {
        continue;
      }
      const matchingMonth = windowMonths.find(
        month =>
          month.year === eventDate.getFullYear() && month.monthIndex === eventDate.getMonth()
      );
      if (!matchingMonth) {
        continue;
      }
      if (!groupedEvents[matchingMonth.key]) {
        groupedEvents[matchingMonth.key] = [];
      }
      groupedEvents[matchingMonth.key].push(event);
    }

    for (const month of Object.keys(groupedEvents)) {
      groupedEvents[month].sort(
        (a, b) => this.parseDate(a.date).getTime() - this.parseDate(b.date).getTime()
      );
    }

    const displayedMonths = windowMonths
      .map(month => month.key)
      .filter((month, index, months) => groupedEvents[month] && months.indexOf(month) === index);

    return { groupedEvents, displayedMonths };
  }

  private parseDate(dateString: string): Date {
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateString);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]);
      const day = Number(isoMatch[3]);
      return new Date(year, month - 1, day);
    }
    return new Date(dateString);
  }

  private parseTime(time?: string): ParsedTime | null {
    if (!time) {
      return null;
    }
    const match = /^(\d{1,2}):(\d{2})/.exec(time.trim());
    if (!match) {
      return null;
    }
    return { hours: Number(match[1]), minutes: Number(match[2]) };
  }

  private formatMonth(date: Date): string {
    return new Intl.DateTimeFormat(this.locale.locale(), { month: 'long' }).format(date);
  }

  private format12Hour(time: string): string {
    const parsed = this.parseTime(time);
    if (!parsed) {
      return time;
    }
    const date = new Date(2000, 0, 1, parsed.hours, parsed.minutes);
    return new Intl.DateTimeFormat(this.locale.locale(), {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  private formatUtc(date: Date): string {
    const pad = (value: number): string => value.toString().padStart(2, '0');
    return (
      `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
      `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
    );
  }

  private formatDateOnly(date: Date): string {
    const pad = (value: number): string => value.toString().padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  }

  private formatDateDashed(date: Date): string {
    const pad = (value: number): string => value.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}

function escapeIcsText(value: string): string {
  return (value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}
