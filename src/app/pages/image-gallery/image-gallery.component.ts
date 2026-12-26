import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { firstValueFrom } from 'rxjs';
import { AppSettingsService } from '../../core/config/app-settings.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

interface GalleryManifestImage {
  id?: number;
  src: string;
  titleKey?: string;
  title?: string;
}

interface GalleryManifest {
  images: GalleryManifestImage[];
}

export interface GalleryImage {
  id?: number;
  src: string;
  titleKey?: string;
  title?: string;
}

@Component({
  selector: 'app-image-gallery',
  standalone: true,
  templateUrl: './image-gallery.component.html',
  styleUrls: ['./image-gallery.component.css'],
  imports: [A11yModule, PageHeroComponent, RevealDirective, TranslatePipe],
})
export class ImageGalleryComponent implements OnDestroy, OnInit {
  @ViewChild('previousButton', { read: ElementRef })
  private previousButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('nextButton', { read: ElementRef })
  private nextButton?: ElementRef<HTMLButtonElement>;

  private readonly http = inject(HttpClient);
  private readonly settings = inject(AppSettingsService);
  private readonly locale = inject(LocaleService);
  private readonly cdr = inject(ChangeDetectorRef);

  selectedImage?: GalleryImage;
  images: GalleryImage[] = [];
  keyboardNavigationDirection: 'previous' | 'next' | null = null;
  isLoading = true;
  loadError = false;
  private previousBodyOverflow: string | null = null;
  private triggerElement: HTMLElement | null = null;
  private destroyed = false;
  private readonly imageErrors = new Set<string>();

  async ngOnInit(): Promise<void> {
    await this.loadGallery();
  }

  imageTitle(image: GalleryImage): string {
    if (image.titleKey) {
      const translated = this.locale.instant(image.titleKey);
      if (translated !== image.titleKey) {
        return translated;
      }
    }
    return image.title ?? image.src;
  }

  openLightbox(image: GalleryImage, trigger?: EventTarget | null): void {
    if (trigger instanceof HTMLElement) {
      this.triggerElement = trigger;
    } else if (typeof document !== 'undefined') {
      const active = document.activeElement;
      this.triggerElement = active instanceof HTMLElement ? active : null;
    }

    if (!this.selectedImage) {
      this.previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    this.keyboardNavigationDirection = null;
    this.selectedImage = image;
  }

  closeLightbox(): void {
    this.keyboardNavigationDirection = null;
    this.selectedImage = undefined;
    this.restoreBodyOverflow();

    const trigger = this.triggerElement;
    this.triggerElement = null;
    trigger?.focus({ preventScroll: true });
  }

  closeOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeLightbox();
    }
  }

  nextImage(): void {
    if (this.selectedImage && this.images.length > 0) {
      const currentIndex = this.images.indexOf(this.selectedImage);
      const nextIndex = (currentIndex + 1) % this.images.length;
      this.selectedImage = this.images[nextIndex];
    }
  }

  prevImage(): void {
    if (this.selectedImage && this.images.length > 0) {
      const currentIndex = this.images.indexOf(this.selectedImage);
      const prevIndex = (currentIndex - 1 + this.images.length) % this.images.length;
      this.selectedImage = this.images[prevIndex];
    }
  }

  selectPreviousImage(): void {
    this.clearKeyboardNavigationDirection();
    this.prevImage();
  }

  selectNextImage(): void {
    this.clearKeyboardNavigationDirection();
    this.nextImage();
  }

  clearKeyboardNavigationDirection(): void {
    this.keyboardNavigationDirection = null;
  }

  @HostListener('document:keydown', ['$event'])
  handleLightboxKeydown(event: KeyboardEvent): void {
    if (!this.selectedImage) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeLightbox();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextImage();
      this.keyboardNavigationDirection = 'next';
      this.nextButton?.nativeElement.focus({ preventScroll: true });
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevImage();
      this.keyboardNavigationDirection = 'previous';
      this.previousButton?.nativeElement.focus({ preventScroll: true });
    } else {
      this.clearKeyboardNavigationDirection();
    }
  }

  markImageError(src: string): void {
    this.imageErrors.add(src);
  }

  hasImageError(src: string): boolean {
    return this.imageErrors.has(src);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.restoreBodyOverflow();
  }

  revealDelay(index: number): number {
    return Math.min(index * 45, 360);
  }

  private async loadGallery(): Promise<void> {
    this.isLoading = true;
    this.loadError = false;

    try {
      await this.settings.loadSettings();
      const dataUrl = this.settings.gallery().dataUrl || '/assets/data/gallery.json';
      const manifest = await firstValueFrom(this.http.get<GalleryManifest>(dataUrl));
      if (this.destroyed) {
        return;
      }
      this.images = Array.isArray(manifest?.images)
        ? manifest.images
            .filter(image => image && typeof image.src === 'string')
            .map(image => ({
              id: image.id,
              src: image.src,
              titleKey: image.titleKey,
              title: image.title,
            }))
        : [];
      this.isLoading = false;
    } catch (error) {
      if (this.destroyed) {
        return;
      }
      console.error('Failed to load gallery manifest:', error);
      this.loadError = true;
      this.isLoading = false;
    }

    this.cdr.detectChanges();
  }

  private restoreBodyOverflow(): void {
    if (this.previousBodyOverflow !== null) {
      document.body.style.overflow = this.previousBodyOverflow;
      this.previousBodyOverflow = null;
    }
  }
}
