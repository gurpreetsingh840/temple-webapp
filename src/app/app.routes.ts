import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    data: {
      titleKey: 'meta.home.title',
      descriptionKey: 'meta.home.description',
      homeTitle: true,
    },
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent),
    data: { titleKey: 'meta.about.title', descriptionKey: 'meta.about.description' },
  },
  {
    path: 'gallery',
    loadComponent: () =>
      import('./pages/image-gallery/image-gallery.component').then(m => m.ImageGalleryComponent),
    data: { titleKey: 'meta.gallery.title', descriptionKey: 'meta.gallery.description' },
  },
  {
    path: 'events',
    loadComponent: () => import('./pages/events/events.component').then(m => m.EventsComponent),
    data: { titleKey: 'meta.events.title', descriptionKey: 'meta.events.description' },
  },
  {
    path: 'services',
    children: [
      {
        path: 'weekly-programs',
        loadComponent: () =>
          import('./pages/weekly-programs/weekly-programs.component').then(
            m => m.WeeklyProgramsComponent
          ),
        data: {
          titleKey: 'meta.weeklyPrograms.title',
          descriptionKey: 'meta.weeklyPrograms.description',
        },
      },
      {
        path: 'religious-services',
        loadComponent: () =>
          import('./pages/religious-services/religious-services.component').then(
            m => m.ReligiousServicesComponent
          ),
        data: {
          titleKey: 'meta.religiousServices.title',
          descriptionKey: 'meta.religiousServices.description',
        },
      },
      {
        path: 'akhand-path',
        loadComponent: () =>
          import('./pages/akhand-path/akhand-path.component').then(
            m => m.AkhandPathComponent
          ),
        data: {
          titleKey: 'meta.akhandPath.title',
          descriptionKey: 'meta.akhandPath.description',
        },
      },
      {
        path: 'sehaj-path',
        loadComponent: () =>
          import('./pages/sehaj-path/sehaj-path.component').then(
            m => m.SehajPathComponent
          ),
        data: {
          titleKey: 'meta.sehajPath.title',
          descriptionKey: 'meta.sehajPath.description',
        },
      },
      {
        path: 'sukhmani-sahib',
        loadComponent: () =>
          import('./pages/sukhmani-sahib/sukhmani-sahib.component').then(
            m => m.SukhmaniSahibComponent
          ),
        data: {
          titleKey: 'meta.sukhmaniSahib.title',
          descriptionKey: 'meta.sukhmaniSahib.description',
        },
      },
      {
        path: 'anand-karaj',
        loadComponent: () =>
          import('./pages/anand-karaj/anand-karaj.component').then(
            m => m.AnandKarajComponent
          ),
        data: {
          titleKey: 'meta.anandKaraj.title',
          descriptionKey: 'meta.anandKaraj.description',
        },
      },
      {
        path: 'antim-ardas-ceremony',
        loadComponent: () =>
          import('./pages/antim-ardas-ceremony/antim-ardas-ceremony.component').then(
            m => m.AntimArdasCeremonyComponent
          ),
        data: {
          titleKey: 'meta.antimArdas.title',
          descriptionKey: 'meta.antimArdas.description',
        },
      },
    ],
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact.component').then(m => m.ContactComponent),
    data: { titleKey: 'meta.contact.title', descriptionKey: 'meta.contact.description' },
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent),
    data: {
      titleKey: 'meta.notFound.title',
      descriptionKey: 'meta.notFound.description',
      noIndex: true,
    },
  },
];
