import { ErrorHandler, Injectable, inject } from '@angular/core';
import { AnalyticsService } from './analytics.service';

@Injectable({
  providedIn: 'root',
})
export class GlobalErrorHandler implements ErrorHandler {
  private readonly analytics = inject(AnalyticsService);

  /**
   * Handle errors and log them to Firebase Analytics without touching console
   * internals (which previously risked recursive error handling).
   */
  handleError(error: unknown): void {
    let errorMessage: string;
    let errorStack: string | undefined;

    if (error instanceof Error) {
      errorMessage = error.message;
      errorStack = error.stack;
    } else {
      errorMessage = String(error);
    }

    try {
      this.analytics.trackError(errorMessage, {
        stack: errorStack,
        timestamp: new Date().toISOString(),
        url: typeof window !== 'undefined' ? window.location.href : '',
      });
    } catch {
      // Never let analytics failures break error handling or rendering.
    }

    console.error(error);
  }
}
