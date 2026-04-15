import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { DashboardBffApiService } from './dashboard-bff-api.service';
import { BFF_API_BASE_URL } from '@core/tokens/bff-api-base-url.token';
import type { DashboardWidgetBffResponse } from '../models/dashboard-widget-bff.response';

const MOCK_BASE_URL = 'http://localhost:3000';

const MOCK_RESPONSE: DashboardWidgetBffResponse = {
  location: {
    query: 'Lima',
    city: 'Lima',
    region: 'Lima',
    country: 'Peru',
    latitude: -12.06,
    longitude: -77.04,
    timezone: 'America/Lima',
    localTime: '2026-04-15 07:00',
  },
  weather: {
    temperatureCelsius: 23.6,
    temperatureFahrenheit: 74.5,
    feelsLikeCelsius: 22.0,
    description: 'Soleado',
    humidity: 74,
    windKph: 15.5,
    windDirection: 'SO',
    uvIndex: 3,
    visibilityKm: 10,
    pressureMb: 1013,
    cloudCoverage: 5,
    isDay: true,
    lastUpdated: '2026-04-15 12:00',
  },
  bitcoin: {
    currency: 'USD',
    source: 'CoinDesk',
    market: 'ccix',
    instrument: 'BTC-USD',
    price: 74409.39,
    change24h: 1200.5,
    changePercentage24h: 1.64,
    high24h: 75000,
    low24h: 73000,
    open24h: 73200,
    volume24h: 28000000000,
    lastUpdateTs: 1776197424,
  },
  fetchedAt: '2026-04-15T12:00:00.000Z',
};

describe('DashboardBffApiService', () => {
  let service: DashboardBffApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        DashboardBffApiService,
        { provide: BFF_API_BASE_URL, useValue: MOCK_BASE_URL },
      ],
    });
    service = TestBed.inject(DashboardBffApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe instanciarse', () => {
    expect(service).toBeTruthy();
  });

  it('getAggregated hace GET a /api/dashboard-widget con el parámetro location', () => {
    service.getAggregated('Lima').subscribe();

    const req = httpMock.expectOne(
      `${MOCK_BASE_URL}/api/dashboard-widget?location=Lima`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_RESPONSE);
  });

  it('trimea espacios del parámetro location', () => {
    service.getAggregated('  Lima  ').subscribe();

    const req = httpMock.expectOne(
      `${MOCK_BASE_URL}/api/dashboard-widget?location=Lima`,
    );
    req.flush(MOCK_RESPONSE);
  });

  it('devuelve el response tipado correctamente', (done) => {
    service.getAggregated('Lima').subscribe((response) => {
      expect(response.location.city).toBe('Lima');
      expect(response.weather.temperatureCelsius).toBe(23.6);
      expect(response.bitcoin.price).toBe(74409.39);
      done();
    });

    httpMock
      .expectOne(`${MOCK_BASE_URL}/api/dashboard-widget?location=Lima`)
      .flush(MOCK_RESPONSE);
  });

  it('convierte un HttpErrorResponse en un Error con el status', (done) => {
    service.getAggregated('InvalidCity').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('500');
        done();
      },
    });

    httpMock
      .expectOne(`${MOCK_BASE_URL}/api/dashboard-widget?location=InvalidCity`)
      .flush(
        { message: 'Internal Server Error' },
        { status: 500, statusText: 'Internal Server Error' },
      );
  });

  it('propaga errores no-HTTP sin transformar', (done) => {
    const networkError = new ErrorEvent('network error');
    service.getAggregated('Lima').subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('0');
        done();
      },
    });

    httpMock
      .expectOne(`${MOCK_BASE_URL}/api/dashboard-widget?location=Lima`)
      .error(networkError);
  });
});
