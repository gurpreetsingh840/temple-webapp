import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, OnDestroy, OnInit, ViewChild, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { A11yModule } from '@angular/cdk/a11y';
import { filter } from 'rxjs/operators';
import { AppSettingsService } from '../../services/app-settings.service';
import { TextSize, ThemeService } from '../../services/theme.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

interface MenuItem {
  path: string;
  labelKey: string;
  children?: MenuItem[];
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, A11yModule, TranslatePipe],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  darkMode = input<boolean>(false);
  toggleDarkMode = output<void>();

  @ViewChild('servicesToggle') private servicesToggle?: ElementRef<HTMLButtonElement>;
  @ViewChild('servicesMenu') private servicesMenu?: ElementRef<HTMLElement>;
  @ViewChild('mobileToggle') private mobileToggle?: ElementRef<HTMLButtonElement>;
  @ViewChild('mobileClose') private mobileClose?: ElementRef<HTMLButtonElement>;

  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);
  readonly settings = inject(AppSettingsService);

  readonly menuItems: MenuItem[] = [
    { path: '/', labelKey: 'nav.home' },
    {
      path: '/services/religious-services',
      labelKey: 'nav.services',
      children: [
        { path: '/services/religious-services', labelKey: 'nav.servicesOverview' },
        { path: '/services/akhand-path', labelKey: 'nav.akhandPath' },
        { path: '/services/sehaj-path', labelKey: 'nav.sehajPath' },
        { path: '/services/sukhmani-sahib', labelKey: 'nav.sukhmaniSahib' },
        { path: '/services/anand-karaj', labelKey: 'nav.anandKaraj' },
        { path: '/services/antim-ardas-ceremony', labelKey: 'nav.antimArdas' },
      ],
    },
    { path: '/services/weekly-programs', labelKey: 'nav.programs' },
    { path: '/events', labelKey: 'nav.events' },
    { path: '/gallery', labelKey: 'nav.gallery' },
    { path: '/about', labelKey: 'nav.about' },
    { path: '/contact', labelKey: 'nav.contact' },
  ];

  readonly isMenuOpen = signal(false);
  readonly servicesMenuOpen = signal(false);
  readonly textSize = this.themeService.textSize;
  readonly textSizes: TextSize[] = ['small', 'normal', 'large'];
  readonly scrollProgress = signal(0);
  readonly isScrolled = signal(false);
  private scrollFrame = 0;

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        window.scrollTo(0, 0);
        this.closeMenusWithoutFocusRestore();
      });
  }

  ngOnInit(): void {
    this.onWindowScroll();
  }

  ngOnDestroy(): void {
    if (this.scrollFrame) {
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = 0;
    }
  }

  onWindowScroll(): void {
    if (this.scrollFrame) {
      return;
    }

    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const scrollTop = window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      this.isScrolled.set(scrollTop > 12);
      this.scrollProgress.set(scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0);
    });
  }

  toggleMenu(): void {
    const opening = !this.isMenuOpen();
    this.isMenuOpen.set(opening);
    if (opening) {
      this.servicesMenuOpen.set(false);
      setTimeout(() => this.mobileClose?.nativeElement.focus());
    } else {
      this.restoreMobileToggleFocus();
    }
  }

  closeMenu(): void {
    const wasOpen = this.isMenuOpen();
    this.isMenuOpen.set(false);
    this.servicesMenuOpen.set(false);
    if (wasOpen) {
      this.restoreMobileToggleFocus();
    }
  }

  openServicesMenu(): void {
    this.servicesMenuOpen.set(true);
  }

  toggleServicesMenu(): void {
    this.servicesMenuOpen.update(value => !value);
  }

  closeServicesMenuOnPointerLeave(event: MouseEvent): void {
    const dropdown = event.currentTarget;
    if (dropdown instanceof HTMLElement && !dropdown.contains(document.activeElement)) {
      this.servicesMenuOpen.set(false);
    }
  }

  closeServicesMenuOnFocusLeave(event: FocusEvent): void {
    const dropdown = event.currentTarget;
    const nextTarget = event.relatedTarget;
    if (
      dropdown instanceof HTMLElement &&
      (!(nextTarget instanceof Node) || !dropdown.contains(nextTarget))
    ) {
      this.servicesMenuOpen.set(false);
    }
  }

  onServicesToggleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.servicesMenuOpen()) {
      event.preventDefault();
      this.closeServicesMenu(true);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.servicesMenuOpen.set(true);
      setTimeout(() => this.focusMenuItem(event.key === 'ArrowUp' ? 'last' : 'first'));
    }
  }

  onServicesMenuKeydown(event: KeyboardEvent): void {
    const menu = this.servicesMenu?.nativeElement;
    if (!menu) {
      return;
    }

    const links = Array.from(menu.querySelectorAll<HTMLAnchorElement>('a'));
    if (links.length === 0) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeServicesMenu(true);
      return;
    }

    const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % links.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? links.length - 1 : currentIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = links.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      links[nextIndex].focus();
    }
  }

  setTextSize(size: TextSize): void {
    this.themeService.setTextSize(size);
  }

  textSizeAriaLabelKey(size: TextSize): string {
    if (size === 'small') {
      return 'a11y.textSizeSmall';
    }
    if (size === 'large') {
      return 'a11y.textSizeLarge';
    }
    return 'a11y.textSizeNormal';
  }

  textSizeSymbol(index: number): string {
    return index === 0 ? 'A−' : index === 1 ? 'A' : 'A+';
  }

  onToggleDarkMode(): void {
    this.toggleDarkMode.emit();
    this.closeMenusWithoutFocusRestore();
  }

  private closeServicesMenu(restoreFocus: boolean): void {
    this.servicesMenuOpen.set(false);
    if (restoreFocus) {
      this.servicesToggle?.nativeElement.focus();
    }
  }

  private focusMenuItem(position: 'first' | 'last'): void {
    const links = Array.from(
      this.servicesMenu?.nativeElement.querySelectorAll<HTMLAnchorElement>('a') ?? []
    );
    if (links.length === 0) {
      return;
    }
    links[position === 'last' ? links.length - 1 : 0].focus();
  }

  private restoreMobileToggleFocus(): void {
    setTimeout(() => this.mobileToggle?.nativeElement.focus());
  }

  private closeMenusWithoutFocusRestore(): void {
    this.isMenuOpen.set(false);
    this.servicesMenuOpen.set(false);
  }
}
