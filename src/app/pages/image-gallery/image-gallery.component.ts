import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { PageHeroComponent } from "../../shared/components/page-hero/page-hero.component";
import { A11yModule } from '@angular/cdk/a11y';

@Component({
  selector: 'app-image-gallery',
  standalone: true,
  templateUrl: './image-gallery.component.html',
  styleUrls: ['./image-gallery.component.css'],
  imports: [CommonModule, PageHeroComponent, A11yModule]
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
    const imagesFolder = 'assets/images';
    const imageCount = 24;

    for (let i = 1; i <= imageCount; i++) {
      this.images.push({
        src: `${imagesFolder}/gallery-image-${i}.jpg`,
        title: `Golden Temple Image ${i}`
      });
    }
  }

  ngOnDestroy(): void {
    this.restoreBodyOverflow();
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