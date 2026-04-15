import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import type { DashboardWidgetBffResponse } from '@features/dashboard/domain/models/dashboard-widget-bff.response';
import { BFF_API_BASE_URL } from '@core/tokens/bff-api-base-url.token';

/**
 * Adaptador HTTP hacia el BFF (patrón Adapter + contrato tipado).
 * Concentra URL, query params y manejo mínimo de errores de transporte.
 */
@Injectable({ providedIn: 'root' })
export class DashboardBffApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(BFF_API_BASE_URL);

  getAggregated(location: string): Observable<DashboardWidgetBffResponse> {
    const trimmed = location.trim();
    const url = `${this.baseUrl}/api/dashboard-widget`;

    return this.http
      .get<DashboardWidgetBffResponse>(url, {
        params: { location: trimmed },
      })
      .pipe(
        catchError((err: unknown) => {
          if (err instanceof HttpErrorResponse) {
            return throwError(
              () => new Error(`BFF ${err.status}: ${err.message}`),
            );
          }
          return throwError(() => err);
        }),
      );
  }
}
