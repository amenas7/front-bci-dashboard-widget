import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationService } from '@shared/services/notification.service';

/**
 * Interceptor funcional para manejo global de errores HTTP.
 * Responsabilidad: mapear errores a mensajes UX y emitir notificaciones.
 *
 * el BFF ya aplica la política de reintentos contra los proveedores externos (WeatherAPI, CoinDesk).
 */
export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const errorMessage = getErrorMessage(error);
      
      console.error('[HTTP Error]', {
        url: req.url,
        method: req.method,
        status: error.status,
        message: errorMessage,
        error,
      });

      // Notificar al usuario solo para ciertos errores
      if (shouldNotifyUser(error)) {
        notificationService.showError(errorMessage);
      }

      return throwError(() => new Error(errorMessage));
    }),
  );
};

/**
 * Extrae un mensaje de error user-friendly basado en el HttpErrorResponse.
 */
function getErrorMessage(error: HttpErrorResponse): string {
  // Error de red (sin conexión)
  if (error.status === 0) {
    return 'No se pudo conectar al servidor. Verifica tu conexión a internet.';
  }

  // Errores del servidor con mensaje personalizado
  if (error.error?.message) {
    return error.error.message;
  }

  // Errores HTTP estándar
  switch (error.status) {
    case 400:
      return 'Solicitud inválida. Verifica los datos enviados.';
    case 401:
      return 'No autorizado. Inicia sesión nuevamente.';
    case 403:
      return 'No tienes permisos para realizar esta acción.';
    case 404:
      return 'Recurso no encontrado.';
    case 408:
      return 'Tiempo de espera agotado. Intenta nuevamente.';
    case 429:
      return 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.';
    case 500:
      return 'Error interno del servidor. Intenta más tarde.';
    case 502:
      return 'Servidor no disponible temporalmente.';
    case 503:
      return 'Servicio en mantenimiento. Intenta más tarde.';
    case 504:
      return 'Tiempo de espera del servidor agotado.';
    default:
      return `Error inesperado (${error.status}). Intenta nuevamente.`;
  }
}

/**
 * Determina si se debe mostrar una notificación al usuario.
 */
function shouldNotifyUser(error: HttpErrorResponse): boolean {
  // No notificar errores de red en desarrollo (para evitar spam)
  if (error.status === 0 && !isProduction()) {
    return false;
  }

  // Notificar solo errores 4xx y 5xx
  return error.status >= 400;
}

/**
 * Verifica si la app está en modo producción.
 */
function isProduction(): boolean {
  return false; // TODO: obtener de environment
}
