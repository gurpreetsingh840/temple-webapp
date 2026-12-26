import { HttpClient, provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, ErrorHandler, inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AppSettingsService } from './core/config/app-settings.service';
import { JsonSettingsDataSource, SETTINGS_DATA_SOURCE } from './core/config/settings-data-source';
import { LocaleService } from './core/i18n/locale.service';
import { VersionService } from './services/version.service';
import { GlobalErrorHandler } from './shared/services/global-error-handler.service';

import { getAnalytics } from 'firebase/analytics';
import { FirebaseApp, initializeApp } from 'firebase/app';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    {
      provide: SETTINGS_DATA_SOURCE,
      useClass: JsonSettingsDataSource,
    },
    provideAppInitializer(() => {
      // create local promise
      const appSettingsService = inject(AppSettingsService);
      const localeService = inject(LocaleService);
      const http = inject(HttpClient);
      const versionService = new VersionService(http);

      return Promise.all([appSettingsService.loadSettings(), localeService.loadLocale()]).then(
        async () => {
          loadFireBase(appSettingsService);
          try {
            await versionService.checkVersion();
          } catch (error) {
            console.error('Failed to check version:', error);
          }
          return true;
        }
      );
    }),
    {
      provide: ErrorHandler,
      useClass: GlobalErrorHandler,
    },
  ],
};

function loadFireBase(appSettingsService: AppSettingsService) {
  try {
    const firebaseConfig = appSettingsService.getFirebaseConfig();
    if (firebaseConfig.apiKey) {
      const firebaseApp: FirebaseApp = initializeApp(firebaseConfig);
      getAnalytics(firebaseApp);
    }
    // Optional: Set global analytics properties or user ID
    // analytics.setUserId('user123');
  } catch (error) {
    console.error('Firebase Initialization Error:', error);
  }
}
