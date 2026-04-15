import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { NotificationService } from '@shared/services/notification.service';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  let notificationService: NotificationService;

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        NotificationService,
      ],
    });
    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    notificationService = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    httpMock.verify();
    jest.restoreAllMocks();
  });

  it('deja pasar respuestas exitosas sin modificarlas', (done) => {
    const mockData = { value: 42 };
    httpClient.get('/api/test').subscribe({
      next: (data) => {
        expect(data).toEqual(mockData);
        done();
      },
    });
    httpMock.expectOne('/api/test').flush(mockData);
  });

  it('convierte un error 404 en un Error con el mensaje correspondiente', (done) => {
    httpClient.get('/api/not-found').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('Recurso no encontrado');
        done();
      },
    });
    httpMock
      .expectOne('/api/not-found')
      .flush({}, { status: 404, statusText: 'Not Found' });
  });

  it('muestra notificación de error para errores 4xx', fakeAsync(() => {
    const showErrorSpy = jest.spyOn(notificationService, 'showError');

    httpClient.get('/api/forbidden').subscribe({ error: () => {} });
    httpMock
      .expectOne('/api/forbidden')
      .flush({}, { status: 403, statusText: 'Forbidden' });

    tick();
    expect(showErrorSpy).toHaveBeenCalledWith(
      'No tienes permisos para realizar esta acción.',
    );
    // Drenar el timer de auto-eliminación de la notificación (5000ms)
    tick(5001);
  }));

  it('convierte un error 500 en mensaje de servidor', (done) => {
    httpClient.get('/api/error').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('Error interno del servidor');
        done();
      },
    });
    httpMock
      .expectOne('/api/error')
      .flush({}, { status: 500, statusText: 'Internal Server Error' });
  });

  it('usa el mensaje del body del error si está disponible', (done) => {
    httpClient.get('/api/custom-error').subscribe({
      error: (err: Error) => {
        expect(err.message).toBe('Mensaje personalizado del servidor');
        done();
      },
    });
    httpMock
      .expectOne('/api/custom-error')
      .flush(
        { message: 'Mensaje personalizado del servidor' },
        { status: 422, statusText: 'Unprocessable Entity' },
      );
  });

  it('genera mensaje de error genérico para status desconocido', (done) => {
    httpClient.get('/api/unknown').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('418');
        done();
      },
    });
    httpMock
      .expectOne('/api/unknown')
      .flush({}, { status: 418, statusText: "I'm a teapot" });
  });

  it('genera mensaje correcto para error 400', (done) => {
    httpClient.get('/api/bad-request').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('Solicitud inválida');
        done();
      },
    });
    httpMock
      .expectOne('/api/bad-request')
      .flush({}, { status: 400, statusText: 'Bad Request' });
  });

  it('genera mensaje correcto para error 401', (done) => {
    httpClient.get('/api/unauthorized').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('No autorizado');
        done();
      },
    });
    httpMock
      .expectOne('/api/unauthorized')
      .flush({}, { status: 401, statusText: 'Unauthorized' });
  });

  it('genera mensaje correcto para error 429', (done) => {
    httpClient.get('/api/rate-limit').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('Demasiadas solicitudes');
        done();
      },
    });
    httpMock
      .expectOne('/api/rate-limit')
      .flush({}, { status: 429, statusText: 'Too Many Requests' });
  });

  it('genera mensaje correcto para error 503', (done) => {
    httpClient.get('/api/service-unavailable').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('mantenimiento');
        done();
      },
    });
    httpMock
      .expectOne('/api/service-unavailable')
      .flush({}, { status: 503, statusText: 'Service Unavailable' });
  });
});
