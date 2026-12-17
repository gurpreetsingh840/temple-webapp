// src/app/header/header.component.ts
import { Component, HostListener, OnInit, inject, input, output, signal } from '@angular/core';
import { Event, NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Banner, BannerService } from '../../services/banner.service';
import { A11yModule } from '@angular/cdk/a11y';
import { TextSize, ThemeService } from '../../services/theme.service';

interface MenuItem {
  path: string;
  label: string;
  icon?: string;  // SVG path
  children?: MenuItem[];
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    A11yModule
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  // Modern Angular 21 input/output
  darkMode = input<boolean>(false);
  toggleDarkMode = output<void>();
  
  // Inject dependencies using modern inject() function
  private router = inject(Router);
  private bannerService = inject(BannerService);
  private themeService = inject(ThemeService);
  // Use signals for reactive state
  menuItems: MenuItem[] = [
    {
      path: '/',
      label: 'Home'
    },
    {
      path: '/services/religious-services',
      label: 'Services',
      children: [
        { path: '/services/religious-services', label: 'Services overview' },
        { path: '/services/akhand-path', label: 'Akhand Path' },
        { path: '/services/sehaj-path', label: 'Sehaj Path' },
        { path: '/services/sukhmani-sahib', label: 'Sukhmani Sahib' },
        { path: '/services/anand-karaj', label: 'Anand Karaj' },
        { path: '/services/antim-ardas-ceremony', label: 'Antim Ardas' }
      ]
    },
    { path: '/services/weekly-programs', label: 'Programs' },
    { path: '/events', label: 'Events' },
    { path: '/gallery', label: 'Gallery' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' }
  ];

  isMenuOpen = signal(false);
  servicesMenuOpen = signal(false);
  banners = signal<Banner[]>([]);
  textSize = this.themeService.textSize;
  readonly textSizes: TextSize[] = ['small', 'normal', 'large'];
  /** Page scroll progress from 0 to 1, used by the header progress hairline. */
  scrollProgress = signal(0);
  isScrolled = signal(false);
  private scrollFrame = 0;

  @HostListener('window:scroll', [])
  onWindowScroll() {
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

  ngOnInit() {
    this.onWindowScroll();
    this.router.events.pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => {
      window.scrollTo(0, 0);
      this.isMenuOpen.set(false);
      this.servicesMenuOpen.set(false);
    });

    this.bannerService.getBanners().subscribe(banners => {
      this.banners.set(banners);
    });
  }

  toggleMenu() {
    this.isMenuOpen.update(value => !value);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
    this.servicesMenuOpen.set(false);
  }

  openServicesMenu() {
    this.servicesMenuOpen.set(true);
  }

  closeServicesMenuOnPointerLeave(event: MouseEvent) {
    const dropdown = event.currentTarget;
    if (dropdown instanceof HTMLElement && !dropdown.contains(document.activeElement)) {
      this.servicesMenuOpen.set(false);
    }
  }

  closeServicesMenuOnFocusLeave(event: FocusEvent) {
    const dropdown = event.currentTarget;
    const nextTarget = event.relatedTarget;
    if (
      dropdown instanceof HTMLElement &&
      (!(nextTarget instanceof Node) || !dropdown.contains(nextTarget))
    ) {
      this.servicesMenuOpen.set(false);
    }
  }

  toggleServicesMenu() {
    this.servicesMenuOpen.update(value => !value);
  }

  setTextSize(size: TextSize) {
    this.themeService.setTextSize(size);
  }

  onToggleDarkMode() {
    this.toggleDarkMode.emit();
    this.closeMenu();
  }

  navigateWithFragment(path: string) {
    const [route, fragment] = path.split('#');
    this.router.navigate([route], { fragment }).then(() => {
      this.isMenuOpen.set(false);

      if (this.router.url.startsWith(route) && fragment) {
        setTimeout(() => {
          const element = document.getElementById(fragment);
          if (element) {
            const headerOffset = 80; // Height of fixed header
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }, 100);
      }
    });
  }
}