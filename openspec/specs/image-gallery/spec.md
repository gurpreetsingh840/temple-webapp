# image-gallery Specification

## Purpose

Displays a responsive 24-photo community gallery at `/gallery` with an accessible modal lightbox viewer supporting previous/next browsing and keyboard navigation.

## Requirements

### Requirement: Gallery Grid Display

The system SHALL render `ImageGalleryComponent` (`src/app/pages/image-gallery/image-gallery.component.ts`) at `/gallery` with `<app-page-hero>` and a grid of 24 `<button class="gallery-item">` cards (`assets/images/gallery/gallery-image-1.webp` through `24.webp`) using `RevealDirective` and responsive landscape/portrait span classes.

#### Scenario: Visitor views gallery grid
- **WHEN** a user navigates to `/gallery`
- **THEN** all 24 photo buttons render with thumbnail images and hover/focus captions

### Requirement: Lightbox Photo Viewer

The system SHALL open a modal lightbox (`role="dialog" aria-modal="true" aria-labelledby="lightbox-title"` with `cdkTrapFocus`) when a gallery item is activated, lock `document.body.style.overflow`, allow cycling images via previous/next buttons or `ArrowLeft`/`ArrowRight` keys, display a live counter (`aria-live="polite"`), and close on close button click, backdrop click, `Escape`, or component destruction while restoring `document.body.style.overflow`.

#### Scenario: User navigates and closes lightbox with keyboard
- **WHEN** the lightbox is open and the user presses `ArrowRight`, `ArrowLeft`, or `Escape`
- **THEN** `ArrowRight`/`ArrowLeft` advance/retreat the active image circularly and focus the corresponding navigation button, while `Escape` closes the lightbox and restores body scroll

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/image-gallery/image-gallery.component.ts:23-36,80-82`: Opening the lightbox does not record `document.activeElement`, and closing via button, backdrop, or `Escape` does not restore focus to the triggering thumbnail button (WCAG 2.4.3).
- `src/app/pages/image-gallery/image-gallery.component.html:26`: Backdrop dismissal uses `(click)="closeOnBackdrop($event)"` on a non-interactive `<div class="lightbox-backdrop">`.
- `src/app/pages/image-gallery/image-gallery.component.html:27-30`: Dialog uses `<section role="dialog">` instead of `<div role="dialog">`.
- `src/app/pages/image-gallery/image-gallery.component.css:224-244`: `.gallery-item-caption` stays hidden (`opacity: 0`) on touch tablets between `561px` and `1024px` unless hovered/focused.

### Hardcoded / Duplicated Styles
- `src/app/pages/image-gallery/image-gallery.component.css:56-57,90,110-113`: Hardcodes caption overlay gradient `rgb(15 20 30 / 0.82)`, `#fff`, custom `box-shadow`, and re-declares `h2` font/color tokens instead of shared CSS variables/primitives.

### Hardcoded Temple Details
- `src/app/pages/image-gallery/image-gallery.component.ts:109,112`: Hardcodes `"Gurudwara Singh Sabha Richmond"` inside image titles `7` and `10`.

### Hardcoded UI Strings & i18n
- `src/app/pages/image-gallery/image-gallery.component.ts:103-126` & `.html:2-69`: All 24 photo titles, hero title/description, section `aria-label`, button `aria-label` prefix/suffix, `"Community moments"`, `"Close photo viewer"`, `"Previous photo"`, `"Next photo"`, counter `"of ... photos"`, and keyboard hint are hardcoded English.

### Loading / Empty / Error States & Bugs
- `src/app/pages/image-gallery/image-gallery.component.html:18,57`: Missing `(error)` fallback and loading placeholder state for grid thumbnails and full-size lightbox images.
- `src/app/pages/image-gallery/image-gallery.component.html:8`: `@for` loop lacks an `@empty` state.
- `src/app/pages/image-gallery/image-gallery.component.ts:98-132`: Image list is hardcoded in TS rather than loaded from a configurable manifest/settings feed.
