import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppSettings } from '../../core/models/app-settings.model';
import { SETTINGS_DATA_SOURCE, SettingsDataSource } from '../../core/config/settings-data-source';
import { LOCALE_LOADER, LocaleLoader } from '../../core/i18n/locale-loader';
import { LocaleService } from '../../core/i18n/locale.service';
import { ImageGalleryComponent } from './image-gallery.component';

const localeLoader: LocaleLoader = {
  loadLocale: jasmine.createSpy('loadLocale').and.resolveTo({
    gallery: {
      heroTitle: 'Image Gallery',
      heroDescription: 'Gallery description',
      eyebrow: 'Community moments',
      sectionLabel: 'Photo gallery',
      loading: 'Loading gallery images',
      error: 'Gallery images could not be loaded right now.',
      empty: 'No gallery images are available yet.',
      viewImage: 'View {{title}} in the photo viewer',
      close: 'Close photo viewer',
      previous: 'Previous photo',
      next: 'Next photo',
      counter: '{{current}} of {{total}} photos',
      keyboardHint: 'Use the arrow keys to browse; Escape closes.',
      imageUnavailable: 'Image unavailable',
      imageTitles: {
        darbarCanopy: 'Darbar canopy',
        darbarFlowers: 'Darbar flowers',
      },
    },
  }),
};

describe('ImageGalleryComponent', () => {
  let fixture: ComponentFixture<ImageGalleryComponent>;
  let httpMock: HttpTestingController;
  let dataSource: SettingsDataSource;

  beforeEach(async () => {
    dataSource = {
      loadSettings: jasmine
        .createSpy('loadSettings')
        .and.resolveTo({ gallery: { dataUrl: '/assets/data/test-gallery.json' } }),
    };

    TestBed.configureTestingModule({
      imports: [ImageGalleryComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SETTINGS_DATA_SOURCE, useValue: dataSource },
        { provide: LOCALE_LOADER, useValue: localeLoader },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    await TestBed.inject(LocaleService).loadLocale('en');
    document.body.style.overflow = '';
  });

  afterEach(() => {
    fixture?.destroy();
    httpMock.verify();
    document.body.style.overflow = '';
    TestBed.resetTestingModule();
  });

  async function renderAndRequest(): Promise<ComponentFixture<ImageGalleryComponent>> {
    const created = TestBed.createComponent(ImageGalleryComponent);
    created.detectChanges();
    await new Promise(resolve => setTimeout(resolve));
    return created;
  }

  it('shows loading, then renders localized gallery items and handles manifest URL from settings', async () => {
    fixture = await renderAndRequest();
    expect(fixture.nativeElement.textContent).toContain('Loading gallery images');

    const request = httpMock.expectOne('/assets/data/test-gallery.json');
    expect(request.request.method).toBe('GET');
    request.flush({
      images: [
        { src: 'assets/images/a.webp', titleKey: 'gallery.imageTitles.darbarCanopy' },
        { src: 'assets/images/b.webp', title: 'Fallback title' },
      ],
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.gallery-item');
    expect(buttons.length).toBe(2);
    expect(buttons[0].getAttribute('aria-label')).toBe('View Darbar canopy in the photo viewer');
    expect(buttons[1].getAttribute('aria-label')).toBe('View Fallback title in the photo viewer');
    expect(buttons[0].querySelector('img')?.getAttribute('alt')).toBe('Darbar canopy');
  });

  it('renders localized empty state when manifest has no images', async () => {
    fixture = await renderAndRequest();
    httpMock.expectOne('/assets/data/test-gallery.json').flush({ images: [] });
    await fixture.whenStable();
    fixture.detectChanges();

    const message = fixture.nativeElement.querySelector('.gallery-message');
    expect(message.textContent).toContain('No gallery images are available yet.');
    expect(message.getAttribute('role')).toBe('status');
  });

  it('renders an alert when the manifest request fails', async () => {
    const consoleSpy = spyOn(console, 'error');
    fixture = await renderAndRequest();
    httpMock
      .expectOne('/assets/data/test-gallery.json')
      .flush({ message: 'error' }, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    fixture.detectChanges();

    const message = fixture.nativeElement.querySelector('.gallery-message--error');
    expect(message.textContent).toContain('Gallery images could not be loaded right now.');
    expect(message.getAttribute('role')).toBe('alert');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('opens accessible lightbox, navigates with arrows, and restores focus and body scroll', async () => {
    fixture = await renderAndRequest();
    httpMock.expectOne('/assets/data/test-gallery.json').flush({
      images: [
        { src: 'assets/images/a.webp', titleKey: 'gallery.imageTitles.darbarCanopy' },
        { src: 'assets/images/b.webp', titleKey: 'gallery.imageTitles.darbarFlowers' },
      ],
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const firstButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.gallery-item')!;
    firstButton.focus();
    firstButton.click();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('lightbox-title');
    expect(document.body.style.overflow).toBe('hidden');
    expect(fixture.nativeElement.querySelector('#lightbox-title').textContent).toContain(
      'Darbar canopy'
    );

    const nextButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.lightbox-navigation.next'
    )!;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#lightbox-title').textContent).toContain(
      'Darbar flowers'
    );
    expect(document.activeElement).toBe(nextButton);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(firstButton);
  });
});
