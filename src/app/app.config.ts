import { APP_BASE_HREF } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';

import { BFF_API_BASE_URL } from '@core/tokens/bff-api-base-url.token';
import { MFE_BASE_URL } from '@core/tokens/mfe-base-url.token';
import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: APP_BASE_HREF, useValue: '/dashboard' },
    { provide: BFF_API_BASE_URL, useValue: 'http://localhost:3000' },
    { provide: MFE_BASE_URL, useValue: 'http://localhost:4201' },
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideAnimations(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
  ],
};
