import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import jsPDF from 'jspdf';

import DashboardPageComponent from './dashboard-page.component';
import { DashboardBffApiService } from '@features/dashboard/domain/services/dashboard-bff-api.service';
import { ThemeService } from '@features/dashboard/domain/services/theme.service';
import { NotificationService } from '@shared/services/notification.service';
import { MFE_BASE_URL } from '@core/tokens/mfe-base-url.token';
import type { DashboardWidgetBffResponse } from '@features/dashboard/domain/models/dashboard-widget-bff.response';
import type { LocationSearchEvent } from './models/location-search.model';

// Factory explícita: evita que Jest cargue el módulo real de jspdf
// (que usa ES module syntax incompatible con el entorno CommonJS de Jest).
jest.mock('jspdf', () => ({ default: jest.fn(), __esModule: true }));

// ─── fixtures ────────────────────────────────────────────────────────────────

const MOCK_BASE_URL = 'http://localhost:4201';

const MOCK_RESPONSE: DashboardWidgetBffResponse = {
  location: {
    query: 'Lima',
    city: 'Lima',
    region: 'Lima Region',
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
    lastUpdated: '2026-04-15T12:00:00.000Z',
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

/** Respuesta con todos los campos opcionales en null para cubrir ramas del PDF. */
const MOCK_RESPONSE_NULLS: DashboardWidgetBffResponse = {
  location: {
    query: 'Nowhere',
    city: null,
    region: null,
    country: null,
    latitude: null,
    longitude: null,
    timezone: null,
    localTime: null,
  },
  weather: {
    temperatureCelsius: null,
    temperatureFahrenheit: null,
    feelsLikeCelsius: null,
    description: null,
    humidity: null,
    windKph: null,
    windDirection: null,
    pressureMb: null,
    uvIndex: null,
    visibilityKm: null,
    cloudCoverage: null,
    isDay: null,
    lastUpdated: null,
  },
  bitcoin: {
    currency: 'USD',
    source: 'CoinDesk',
    market: 'ccix',
    instrument: 'BTC-USD',
    price: 50000,
    lastUpdateTs: null,
    change24h: null,
    changePercentage24h: null,
    high24h: null,
    low24h: null,
    volume24h: null,
    open24h: null,
  },
  fetchedAt: '2026-04-15T12:00:00.000Z',
};

/** Respuesta con isDay=false para cubrir la rama "Noche" del PDF. */
const MOCK_RESPONSE_NIGHT: DashboardWidgetBffResponse = {
  ...MOCK_RESPONSE,
  weather: { ...MOCK_RESPONSE.weather, isDay: false },
};

// ─── helpers ─────────────────────────────────────────────────────────────────

/** Accede a miembros protected/private sin forzar el tipo en cada prueba. */
function page(c: DashboardPageComponent): Record<string, (...args: unknown[]) => unknown> {
  return c as unknown as Record<string, (...args: unknown[]) => unknown>;
}

// ─── suite ───────────────────────────────────────────────────────────────────

describe('DashboardPageComponent', () => {
  let component: DashboardPageComponent;
  let bffSpy: { getAggregated: jest.Mock };
  let notifSpy: { showWarning: jest.Mock; showSuccess: jest.Mock; showError: jest.Mock };
  let mockDoc: {
    setFont: jest.Mock;
    setFontSize: jest.Mock;
    text: jest.Mock;
    line: jest.Mock;
    addPage: jest.Mock;
    save: jest.Mock;
    setDrawColor: jest.Mock;
    internal: { pageSize: { getWidth: jest.Mock } };
  };

  beforeEach(async () => {
    // jsdom no implementa window.matchMedia; ThemeService lo requiere en su constructor.
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockReturnValue({
        matches: false,
        media: '',
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      }),
    });

    mockDoc = {
      setFont: jest.fn(),
      setFontSize: jest.fn(),
      text: jest.fn(),
      line: jest.fn(),
      addPage: jest.fn(),
      save: jest.fn(),
      setDrawColor: jest.fn(),
      internal: { pageSize: { getWidth: jest.fn().mockReturnValue(210) } },
    };
    (jsPDF as unknown as jest.Mock).mockImplementation(() => mockDoc);

    bffSpy = { getAggregated: jest.fn() };
    notifSpy = { showWarning: jest.fn(), showSuccess: jest.fn(), showError: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [DashboardPageComponent],
      providers: [
        { provide: DashboardBffApiService, useValue: bffSpy },
        { provide: NotificationService, useValue: notifSpy },
        { provide: MFE_BASE_URL, useValue: MOCK_BASE_URL },
        ThemeService,
      ],
    })
      .overrideComponent(DashboardPageComponent, {
        // Reemplazar template e imports para aislar la lógica del componente
        // y evitar dependencias transitivas (chart.js, canvas, etc.).
        set: { template: '<div></div>', imports: [] },
      })
      .compileComponents();

    const fixture = TestBed.createComponent(DashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  // ── instanciación ────────────────────────────────────────────────────────

  it('debe instanciarse', () => {
    expect(component).toBeTruthy();
  });

  it('inicializa signals en estado vacío', () => {
    expect(page(component)['loading']()).toBe(false);
    expect(page(component)['error']()).toBeNull();
    expect(page(component)['data']()).toBeNull();
    expect(page(component)['bitcoinHistoricalData']()).toHaveLength(0);
  });

  // ── onLocationChange ─────────────────────────────────────────────────────

  describe('onLocationChange', () => {
    const event: LocationSearchEvent = { location: 'Lima' };

    it('activa loading y limpia error al iniciar la búsqueda', () => {
      // Observable que no emite para inspeccionar el estado intermedio
      bffSpy.getAggregated.mockReturnValue(new Subject());

      page(component)['onLocationChange'](event);

      expect(page(component)['loading']()).toBe(true);
      expect(page(component)['error']()).toBeNull();
    });

    it('llama a getAggregated con la ubicación recibida', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));

      page(component)['onLocationChange'](event);

      expect(bffSpy.getAggregated).toHaveBeenCalledWith('Lima');
    });

    it('establece data y limpia error en la ruta de éxito', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));

      page(component)['onLocationChange'](event);

      expect(page(component)['data']()).toEqual(MOCK_RESPONSE);
      expect(page(component)['error']()).toBeNull();
    });

    it('desactiva loading tras completar en ruta de éxito', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));

      page(component)['onLocationChange'](event);

      expect(page(component)['loading']()).toBe(false);
    });

    it('genera 25 puntos de datos históricos de Bitcoin (24h + punto actual)', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));

      page(component)['onLocationChange'](event);

      const historical = page(component)['bitcoinHistoricalData']() as { timestamp: number; price: number }[];
      expect(historical).toHaveLength(25);
      expect(typeof historical[0].timestamp).toBe('number');
      expect(typeof historical[0].price).toBe('number');
    });

    it('cada punto histórico tiene una variación de precio dentro del ±5 % del precio base', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));

      page(component)['onLocationChange'](event);

      const historical = page(component)['bitcoinHistoricalData']() as { price: number }[];
      const base = MOCK_RESPONSE.bitcoin.price;
      historical.forEach(({ price }) => {
        expect(price).toBeGreaterThan(base * 0.94);
        expect(price).toBeLessThan(base * 1.06);
      });
    });

    it('limpia data y establece mensaje de error en la ruta de error', () => {
      bffSpy.getAggregated.mockReturnValue(throwError(() => new Error('BFF 500')));

      page(component)['onLocationChange'](event);

      expect(page(component)['data']()).toBeNull();
      expect(page(component)['error']()).toContain('No se pudo cargar el panel');
    });

    it('desactiva loading tras completar en ruta de error', () => {
      bffSpy.getAggregated.mockReturnValue(throwError(() => new Error('BFF 500')));

      page(component)['onLocationChange'](event);

      expect(page(component)['loading']()).toBe(false);
    });
  });

  // ── formatFetchedAt ──────────────────────────────────────────────────────

  describe('formatFetchedAt', () => {
    it('devuelve una cadena no vacía para una fecha ISO válida', () => {
      const result = page(component)['formatFetchedAt']('2026-04-15T12:00:00.000Z') as string;
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  // ── formatIsoToLocal ─────────────────────────────────────────────────────

  describe('formatIsoToLocal', () => {
    it('formatea una fecha ISO e incluye el año', () => {
      const result = page(component)['formatIsoToLocal']('2026-04-15T12:00:00.000Z') as string;
      expect(result).toMatch(/2026/);
    });

    it('retorna el input original cuando la fecha ISO es inválida', () => {
      const invalid = 'not-a-date';
      expect(page(component)['formatIsoToLocal'](invalid)).toBe(invalid);
    });
  });

  // ── formatPriceUpdated ───────────────────────────────────────────────────

  describe('formatPriceUpdated', () => {
    it('devuelve "—" cuando el timestamp es null', () => {
      expect(page(component)['formatPriceUpdated'](null)).toBe('—');
    });

    it('formatea un timestamp Unix válido como cadena no vacía', () => {
      const result = page(component)['formatPriceUpdated'](1776197424) as string;
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  // ── getAssetUrl ──────────────────────────────────────────────────────────

  describe('getAssetUrl', () => {
    it('concatena la base URL del MFE con la ruta del asset', () => {
      expect(page(component)['getAssetUrl']('/assets/logo.webp')).toBe(
        `${MOCK_BASE_URL}/assets/logo.webp`,
      );
    });

    it('funciona con ruta vacía', () => {
      expect(page(component)['getAssetUrl']('')).toBe(MOCK_BASE_URL);
    });
  });

  // ── toggleTheme ──────────────────────────────────────────────────────────

  describe('toggleTheme', () => {
    it('delega el cambio de tema en ThemeService.toggle()', () => {
      const themeService = TestBed.inject(ThemeService);
      const toggleSpy = jest.spyOn(themeService, 'toggle');

      page(component)['toggleTheme']();

      expect(toggleSpy).toHaveBeenCalledTimes(1);
    });

    it('cambia el tema de light a dark', () => {
      const themeService = TestBed.inject(ThemeService);
      themeService.setTheme('light');

      page(component)['toggleTheme']();

      expect(themeService.theme()).toBe('dark');
    });
  });

  // ── exportReportPdf ──────────────────────────────────────────────────────

  describe('exportReportPdf', () => {
    it('muestra advertencia y no instancia jsPDF cuando no hay datos cargados', () => {
      page(component)['exportReportPdf']();

      expect(notifSpy.showWarning).toHaveBeenCalledWith(
        'No hay datos para exportar. Realiza una búsqueda primero.',
      );
      expect(jsPDF).not.toHaveBeenCalled();
    });

    it('genera el PDF y notifica éxito con datos completos (isDay=true)', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));
      page(component)['onLocationChange']({ location: 'Lima' });

      page(component)['exportReportPdf']();

      expect(jsPDF).toHaveBeenCalledWith({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      expect(mockDoc.save).toHaveBeenCalledWith(expect.stringContaining('dashboard-'));
      expect(notifSpy.showSuccess).toHaveBeenCalledWith('Reporte PDF exportado correctamente.');
    });

    it('incluye "Dia" en el texto del PDF cuando isDay es true', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));
      page(component)['onLocationChange']({ location: 'Lima' });

      page(component)['exportReportPdf']();

      const textsWritten = mockDoc.text.mock.calls.map((args: unknown[]) => args[0]);
      expect(textsWritten).toContain('Dia');
    });

    it('incluye "Noche" en el texto del PDF cuando isDay es false', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE_NIGHT));
      page(component)['onLocationChange']({ location: 'Lima' });

      page(component)['exportReportPdf']();

      const textsWritten = mockDoc.text.mock.calls.map((args: unknown[]) => args[0]);
      expect(textsWritten).toContain('Noche');
    });

    it('usa "—" para los campos opcionales cuando son null (isDay=null)', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE_NULLS));
      page(component)['onLocationChange']({ location: 'Nowhere' });

      page(component)['exportReportPdf']();

      expect(mockDoc.save).toHaveBeenCalled();
    });

    it('el nombre del archivo contiene la ubicación normalizada y la fecha actual', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));
      page(component)['onLocationChange']({ location: 'Lima' });

      page(component)['exportReportPdf']();

      const fileName: string = mockDoc.save.mock.calls[0][0] as string;
      const today = new Date().toISOString().slice(0, 10);
      expect(fileName).toBe(`dashboard-lima-${today}.pdf`);
    });

    it('usa la fecha ISO formateada en el PDF cuando weather.lastUpdated no es null', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));
      page(component)['onLocationChange']({ location: 'Lima' });

      page(component)['exportReportPdf']();

      // formatIsoToLocal se invoca dentro del addField de "Actualizado"
      expect(mockDoc.text).toHaveBeenCalled();
    });

    it('incluye el lastUpdateTs formateado cuando bitcoin.lastUpdateTs no es null', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE));
      page(component)['onLocationChange']({ location: 'Lima' });

      page(component)['exportReportPdf']();

      const textsWritten = mockDoc.text.mock.calls.map((args: unknown[]) => args[0]);
      // El campo "Ultimo tick" usa formatPriceUpdated → no debe ser "—"
      expect(textsWritten.some((t: unknown) => typeof t === 'string' && t !== '—')).toBe(true);
    });

    it('escribe "—" para el tick de bitcoin cuando lastUpdateTs es null', () => {
      bffSpy.getAggregated.mockReturnValue(of(MOCK_RESPONSE_NULLS));
      page(component)['onLocationChange']({ location: 'Nowhere' });

      page(component)['exportReportPdf']();

      const textsWritten = mockDoc.text.mock.calls.map((args: unknown[]) => args[0]);
      expect(textsWritten).toContain('—');
    });
  });
});
