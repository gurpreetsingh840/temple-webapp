import { Routes } from '@angular/router';
import { AboutComponent } from './pages/about/about.component';
import { EventsComponent } from './pages/events/events.component';
import { HomeComponent } from './pages/home/home.component';
import { ImageGalleryComponent } from './pages/image-gallery/image-gallery.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    data: { titleKey: 'meta.home.title', homeTitle: true },
  },
  {
    path: 'about',
    component: AboutComponent,
    data: { titleKey: 'meta.about.title' },
  },
  {
    path: 'gallery',
    component: ImageGalleryComponent,
    data: { titleKey: 'meta.gallery.title' },
  },
  {
    path: 'events',
    component: EventsComponent,
    data: { titleKey: 'meta.events.title' },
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
        data: { titleKey: 'meta.weeklyPrograms.title' },
      },
      {
        path: 'religious-services',
        loadComponent: () =>
          import('./pages/religious-services/religious-services.component').then(
            m => m.ReligiousServicesComponent
          ),
        data: { titleKey: 'meta.religiousServices.title' },
      },
      {
        path: 'akhand-path',
        loadComponent: () =>
          import('./pages/akhand-path/akhand-path.component').then(
            m => m.AkhandPathComponent
          ),
        data: { titleKey: 'meta.akhandPath.title' },
      },
      {
        path: 'sehaj-path',
        loadComponent: () =>
          import('./pages/sehaj-path/sehaj-path.component').then(
            m => m.SehajPathComponent
          ),
        data: { titleKey: 'meta.sehajPath.title' },
      },
      {
        path: 'sukhmani-sahib',
        loadComponent: () =>
          import('./pages/sukhmani-sahib/sukhmani-sahib.component').then(
            m => m.SukhmaniSahibComponent
          ),
        data: { titleKey: 'meta.sukhmaniSahib.title' },
      },
      {
        path: 'anand-karaj',
        loadComponent: () =>
          import('./pages/anand-karaj/anand-karaj.component').then(
            m => m.AnandKarajComponent
          ),
        data: { titleKey: 'meta.anandKaraj.title' },
      },
      {
        path: 'antim-ardas-ceremony',
        loadComponent: () =>
          import('./pages/antim-ardas-ceremony/antim-ardas-ceremony.component').then(
            m => m.AntimArdasCeremonyComponent
          ),
        data: { titleKey: 'meta.antimArdas.title' },
      },
    ],
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact.component').then(m => m.ContactComponent),
    data: { titleKey: 'meta.contact.title' },
  },
  {
    path: '**',
    component: NotFoundComponent,
    data: { titleKey: 'meta.notFound.title' },
  },
];
