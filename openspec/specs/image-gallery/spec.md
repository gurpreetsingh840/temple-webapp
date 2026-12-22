# image-gallery Specification

## Purpose

Displays a responsive 24-photo community gallery at `/gallery` with an accessible modal lightbox viewer supporting previous/next browsing and keyboard navigation.

## Requirements

### Requirement: Gallery Grid Display

The system SHALL render `ImageGalleryComponent` (`src/app/pages/image-gallery/image-gallery.component.ts`) at `/gallery` with `<app-page-hero>`, a settings-configured manifest (`gallery.dataUrl` defaulting to `/assets/data/gallery.json`) of `<button class="gallery-item">` cards using `RevealDirective` and responsive landscape/portrait span classes, localized image titles/aria labels, and loading/error/empty states.

#### Scenario: Visitor views gallery grid
- **WHEN** a user navigates to `/gallery` and the manifest resolves
- **THEN** all manifest photo buttons render with thumbnails, localized titles/aria labels, and hover/focus/touch-visible captions

#### Scenario: Gallery manifest is loading, empty, or fails
- **WHEN** the manifest request is pending, returns no images, or rejects
- **THEN** the page renders a localized `role="status"` loading state, localized empty state, or localized `role="alert"` error state respectively, and thumbnail/lightbox image errors show a localized fallback

### Requirement: Lightbox Photo Viewer

The system SHALL open a modal lightbox (`role="dialog" aria-modal="true" aria-labelledby="lightbox-title"` on a non-section `<div>` with `cdkTrapFocus`) when a gallery item is activated, record the triggering element, lock `document.body.style.overflow`, allow cycling via previous/next buttons or `ArrowLeft`/`ArrowRight`, display a localized live counter, close via close button/backdrop button/`Escape`, restore body scroll, and restore focus to the triggering thumbnail.

#### Scenario: User navigates and closes lightbox with keyboard
- **WHEN** the lightbox is open and the user presses `ArrowRight`, `ArrowLeft`, or `Escape`
- **THEN** `ArrowRight`/`ArrowLeft` advance/retreat circularly and focus the corresponding navigation button, while `Escape` closes the lightbox, restores body scroll, and returns focus to the triggering thumbnail button

#### Scenario: Modal semantics and backdrop are accessible
- **WHEN** the lightbox is open
- **THEN** the backdrop is a non-tab-stop native button within/adjacent to the dialog, the dialog is a labelled `div role="dialog"`, all icons/SVGs are `aria-hidden`, and lightbox titles/controls/counter/keyboard hint are localized

### Requirement: Shared Gallery Styles and Touch Captions

The system SHALL use shared CSS tokens for gallery overlay gradients/controls and keep captions readable on touch devices without hover.

#### Scenario: Touch visitor views gallery
- **WHEN** the gallery renders on a narrow/touch viewport with `(hover: none)` or `max-width: 560px`
- **THEN** captions remain visible and controls meet `44×44px` targets using semantic tokens rather than raw colors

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
