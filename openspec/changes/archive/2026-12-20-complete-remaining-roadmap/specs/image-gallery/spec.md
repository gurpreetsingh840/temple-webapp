# Spec Delta: image-gallery

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Shared Gallery Styles and Touch Captions

The system SHALL use shared CSS tokens for gallery overlay gradients/controls and keep captions readable on touch devices without hover.

#### Scenario: Touch visitor views gallery
- **WHEN** the gallery renders on a narrow/touch viewport with `(hover: none)` or `max-width: 560px`
- **THEN** captions remain visible and controls meet `44×44px` targets using semantic tokens rather than raw colors
