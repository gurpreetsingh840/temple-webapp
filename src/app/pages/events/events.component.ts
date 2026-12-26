import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  HostListener,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { PageLoaderComponent } from '../../shared/components/page-loader/page-loader.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import {
  EventCategory,
  EventData,
  EventsService,
  GroupedEvents,
} from './events.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, PageLoaderComponent, RevealDirective, TranslatePipe],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})
export class EventsComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly eventsService = inject(EventsService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  groupedEvents: GroupedEvents = {};
  displayedMonths: string[] = [];
  currentMonth = '';
  readonly currentYear = new Date().getFullYear().toString();
  selectedCategory: EventCategory = 'all';
  readonly categories: EventCategory[] = ['all', 'gurpurabs', 'sangrandMasya', 'community'];
  isLoading = true;
  loadError = false;
  openCalendarEventId: number | null = null;

  readonly CHAR_LIMIT = 250;
  readonly MOBILE_CHAR_LIMIT = 150;

  private observer: IntersectionObserver | null = null;
  private viewReady = false;
  private dataReady = false;
  private navigationInitialized = false;
  private destroyed = false;
  private calendarFocusTimer: number | null = null;

  ngOnInit(): void {
    this.eventsService
      .getGroupedEvents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ groupedEvents, displayedMonths }) => {
          if (this.destroyed) {
            return;
          }
          this.groupedEvents = groupedEvents;
          this.displayedMonths = displayedMonths;
          this.currentMonth = this.eventsService.getCurrentMonth();
          this.isLoading = false;
          this.loadError = false;
          this.dataReady = true;
          this.cdr.detectChanges();
          this.initializeMonthNavigation();
        },
        error: () => {
          if (this.destroyed) {
            return;
          }
          this.isLoading = false;
          this.loadError = true;
          this.dataReady = true;
          this.cdr.detectChanges();
        },
      });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.initializeMonthNavigation();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
    this.observer = null;
    if (this.calendarFocusTimer !== null) {
      window.clearTimeout(this.calendarFocusTimer);
      this.calendarFocusTimer = null;
    }
  }

  getMonthFromDate(dateString: string): string {
    return this.eventsService.getMonthFromDate(dateString);
  }

  getDayFromDate(dateString: string): string {
    return this.eventsService.getDayFromDate(dateString);
  }

  getYearFromDate(dateString: string): string {
    return this.eventsService.getYearFromDate(dateString);
  }

  getNanakshahiDate(event: EventData): string | undefined {
    return this.eventsService.getNanakshahiDate(event);
  }

  getCategory(event: EventData): Exclude<EventCategory, 'all'> {
    return this.eventsService.getEventCategory(event);
  }

  getCategoryLabelKey(category: EventCategory): string {
    return `events.categories.${category}`;
  }

  getFilteredEvents(month: string): EventData[] {
    return (this.groupedEvents[month] ?? []).filter(
      event =>
        this.selectedCategory === 'all' || this.getCategory(event) === this.selectedCategory
    );
  }

  getVisibleMonths(): string[] {
    return this.displayedMonths.filter(month => this.getFilteredEvents(month).length > 0);
  }

  setCategory(category: EventCategory): void {
    this.selectedCategory = category;
  }

  monthId(month: string): string {
    return `month-${month.replace(/\s+/g, '-')}`;
  }

  monthHeadingId(month: string): string {
    return `heading-${month.replace(/\s+/g, '-')}`;
  }

  scrollToMonth(month: string): void {
    const element = document.getElementById(this.monthId(month));
    if (!element) {
      return;
    }
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headerOffset = 150;
    const offsetPosition = element.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({
      top: offsetPosition,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  getCalendarLinks(event: EventData) {
    return this.eventsService.generateCalendarLinks(event);
  }

  shouldTruncate(text: string | undefined): boolean {
    const value = text ?? '';
    const limit = this.isMobileView() ? this.MOBILE_CHAR_LIMIT : this.CHAR_LIMIT;
    return value.length > limit;
  }

  getTruncatedText(text: string | undefined): string {
    const value = text ?? '';
    const limit = this.isMobileView() ? this.MOBILE_CHAR_LIMIT : this.CHAR_LIMIT;
    if (value.length <= limit) {
      return value;
    }
    return `${value.slice(0, limit)}...`;
  }

  toggleExpand(event: EventData): void {
    event.isExpanded = !event.isExpanded;
  }

  revealDelay(index: number): number {
    return Math.min(index * 60, 300);
  }

  toggleCalendarDropdown(event: EventData): void {
    if (this.openCalendarEventId === event.id) {
      this.closeCalendarMenu(true);
      return;
    }
    this.openCalendarMenu(event, 0);
  }

  closeCalendarMenu(restoreFocus: boolean): void {
    const eventId = this.openCalendarEventId;
    if (eventId === null) {
      return;
    }
    this.openCalendarEventId = null;
    if (restoreFocus) {
      this.focusCalendarTrigger(eventId);
    }
  }

  onCalendarTriggerKeydown(event: EventData, keyEvent: KeyboardEvent): void {
    if (keyEvent.key === 'ArrowDown') {
      keyEvent.preventDefault();
      if (this.openCalendarEventId === event.id) {
        this.focusCalendarMenuItem(event.id, 0);
      } else {
        this.openCalendarMenu(event, 0);
      }
      return;
    }
    if (keyEvent.key === 'ArrowUp') {
      keyEvent.preventDefault();
      if (this.openCalendarEventId === event.id) {
        this.focusCalendarMenuItem(event.id, -1);
      } else {
        this.openCalendarMenu(event, -1);
      }
      return;
    }
    if (keyEvent.key === 'Escape' && this.openCalendarEventId === event.id) {
      keyEvent.preventDefault();
      this.closeCalendarMenu(true);
    }
  }

  onCalendarMenuKeydown(event: EventData, keyEvent: KeyboardEvent): void {
    if (keyEvent.key === 'Escape') {
      keyEvent.preventDefault();
      this.closeCalendarMenu(true);
      return;
    }

    const items = this.calendarMenuItems(event.id);
    if (items.length === 0) {
      return;
    }
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;

    if (keyEvent.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    } else if (keyEvent.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    } else if (keyEvent.key === 'Home') {
      nextIndex = 0;
    } else if (keyEvent.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      keyEvent.preventDefault();
      items[nextIndex].focus();
    }
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent): void {
    if (this.openCalendarEventId === null) {
      return;
    }
    const target = event.target;
    if (target instanceof Element) {
      const dropdown = target.closest('[data-calendar-dropdown]');
      if (dropdown?.getAttribute('data-calendar-dropdown') === String(this.openCalendarEventId)) {
        return;
      }
    }
    this.closeCalendarMenu(false);
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.openCalendarEventId !== null) {
      event.preventDefault();
      this.closeCalendarMenu(true);
    }
  }

  private initializeMonthNavigation(): void {
    if (
      this.navigationInitialized ||
      !this.viewReady ||
      !this.dataReady ||
      this.loadError ||
      this.destroyed
    ) {
      return;
    }
    this.navigationInitialized = true;

    Promise.resolve().then(() => {
      if (this.destroyed) {
        return;
      }
      this.scrollToMonth(this.currentMonth);
      this.setupIntersectionObserver();
    });
  }

  private setupIntersectionObserver(): void {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }
    this.observer?.disconnect();
    this.observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const month = (entry.target as HTMLElement).dataset['month'];
            if (month) {
              this.zone.run(() => {
                this.currentMonth = month;
                this.cdr.detectChanges();
              });
            }
          }
        }
      },
      {
        threshold: 0.5,
        rootMargin: '0% 0px -70% 0px',
      }
    );

    document
      .querySelectorAll<HTMLElement>('[data-month]')
      .forEach(element => this.observer?.observe(element));
  }

  private openCalendarMenu(event: EventData, focusIndex: number): void {
    this.openCalendarEventId = event.id;
    if (this.calendarFocusTimer !== null) {
      window.clearTimeout(this.calendarFocusTimer);
    }
    this.calendarFocusTimer = window.setTimeout(() => {
      this.calendarFocusTimer = null;
      if (this.openCalendarEventId === event.id && !this.destroyed) {
        this.focusCalendarMenuItem(event.id, focusIndex);
      }
    });
  }

  private focusCalendarTrigger(eventId: number): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.getElementById(`calendar-trigger-${eventId}`)?.focus();
  }

  private focusCalendarMenuItem(eventId: number, index: number): void {
    const items = this.calendarMenuItems(eventId);
    if (items.length === 0) {
      return;
    }
    const normalizedIndex = ((index % items.length) + items.length) % items.length;
    items[normalizedIndex].focus();
  }

  private calendarMenuItems(eventId: number): HTMLElement[] {
    if (typeof document === 'undefined') {
      return [];
    }
    const menu = document.getElementById(`calendar-options-${eventId}`);
    return menu
      ? Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'))
      : [];
  }

  private isMobileView(): boolean {
    return window.innerWidth < 768;
  }
}
