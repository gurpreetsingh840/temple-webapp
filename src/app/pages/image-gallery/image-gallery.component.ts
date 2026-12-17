import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { PageHeroComponent } from "../../shared/components/page-hero/page-hero.component";
import { A11yModule } from '@angular/cdk/a11y';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-image-gallery',
  standalone: true,
  templateUrl: './image-gallery.component.html',
  styleUrls: ['./image-gallery.component.css'],
  imports: [CommonModule, PageHeroComponent, A11yModule, RevealDirective]
})
export class ImageGalleryComponent implements OnDestroy, OnInit {
  @ViewChild('previousButton') private previousButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('nextButton') private nextButton?: ElementRef<HTMLButtonElement>;

  selectedImage?: GalleryImage = undefined;
  images: GalleryImage[] = [];
  keyboardNavigationDirection: 'previous' | 'next' | null = null;
  private previousBodyOverflow: string | null = null;

  openLightbox(image: GalleryImage): void {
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
  }

  closeOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeLightbox();
    }
  }

  nextImage(): void {
    if (this.selectedImage) {
      const currentIndex = this.images.indexOf(this.selectedImage);
      const nextIndex = (currentIndex + 1) % this.images.length;
      this.selectedImage = this.images[nextIndex];
    }
  }

  prevImage(): void {
    if (this.selectedImage) {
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

  ngOnInit(): void {
    const imagesFolder = 'assets/images/gallery';

    // Curated order: lead with the darbar sahib and the sangat, then the grounds.
    const gallery: Array<{ id: number; title: string }> = [
      { id: 1, title: 'Sri Guru Granth Sahib Ji beneath the canopy in the darbar sahib' },
      { id: 15, title: 'The darbar sahib adorned with flowers' },
      { id: 21, title: 'The congregation gathered for Sunday deewan' },
      { id: 23, title: 'The darbar sahib during Sunday deewan' },
      { id: 20, title: 'Sangat seated for kirtan and katha' },
      { id: 19, title: 'The sangat gathered before the darbar sahib' },
      { id: 7, title: 'The Gurudwara Singh Sabha Richmond roadside sign' },
      { id: 5, title: 'The gurdwara building beside the Nishan Sahib' },
      { id: 6, title: 'The Nishan Sahib flying above the gurdwara grounds' },
      { id: 3, title: 'The exterior of Gurudwara Singh Sabha Richmond' },
      { id: 9, title: 'The parking area and grounds' },
      { id: 17, title: 'The gurdwara building on a clear day' },
      { id: 14, title: 'The darbar hall during a program' },
      { id: 22, title: 'The darbar hall during a kirtan program' },
      { id: 16, title: 'The darbar hall before the sangat arrives' },
      { id: 10, title: 'The west wing of the gurdwara' },
      { id: 18, title: 'The hallway toward the darbar sahib' },
      { id: 12, title: 'The hallway leading into the darbar sahib' },
      { id: 13, title: 'A carpeted hallway inside the gurdwara' },
      { id: 2, title: 'The darbar sahib prepared for a deewan' },
      { id: 24, title: 'The darbar hall with screens for the congregation' },
      { id: 8, title: 'The gurdwara entrance sign' },
      { id: 11, title: 'The blue entrance doors of the gurdwara' },
      { id: 4, title: 'The gurdwara parking and entrance' }
    ];

    this.images = gallery.map((image) => ({
      src: `${imagesFolder}/gallery-image-${image.id}.webp`,
      title: image.title
    }));
  }

  ngOnDestroy(): void {
    this.restoreBodyOverflow();
  }

  revealDelay(index: number): number {
    return Math.min(index * 45, 360);
  }

  private restoreBodyOverflow(): void {
    if (this.previousBodyOverflow !== null) {
      document.body.style.overflow = this.previousBodyOverflow;
      this.previousBodyOverflow = null;
    }
  }
}

interface GalleryImage {
  src: string,
  title: string
}