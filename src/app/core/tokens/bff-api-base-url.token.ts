import { InjectionToken } from '@angular/core';

/** URL base del BFF (sin slash final). Se provee en `app.config.ts`. */
export const BFF_API_BASE_URL = new InjectionToken<string>('BFF_API_BASE_URL');
