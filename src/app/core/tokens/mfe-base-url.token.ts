import { InjectionToken } from '@angular/core';

/** URL base del MFE para resolver assets estáticos en contexto single-spa */
export const MFE_BASE_URL = new InjectionToken<string>('MFE_BASE_URL');
