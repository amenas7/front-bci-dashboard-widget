import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Chart } from 'chart.js';
import { BitcoinChartComponent, type BitcoinHistoricalData } from './bitcoin-chart.component';

// Factory explícita: evita que Jest cargue el módulo real de chart.js (ES module).
// Cada llamada a `new Chart(...)` devuelve una instancia distinta con su propio destroy().
jest.mock('chart.js', () => {
  const MockChart = Object.assign(
    jest.fn().mockImplementation(() => ({ destroy: jest.fn() })),
    { register: jest.fn() },
  );
  return {
    Chart: MockChart,
    LineController: {},
    LineElement: {},
    PointElement: {},
    LinearScale: {},
    CategoryScale: {},
    Title: {},
    Tooltip: {},
    Legend: {},
    Filler: {},
  };
});

// ─── fixtures ────────────────────────────────────────────────────────────────

const MOCK_DATA: BitcoinHistoricalData[] = [
  { timestamp: 1744000000, price: 74000 },
  { timestamp: 1744003600, price: 75000 },
  { timestamp: 1744007200, price: 73500 },
];

/** Alias tipado del mock del constructor Chart. */
const MockChart = Chart as unknown as jest.Mock;

// ─── suite ───────────────────────────────────────────────────────────────────

describe('BitcoinChartComponent', () => {
  let fixture: ComponentFixture<BitcoinChartComponent>;
  let component: BitcoinChartComponent;
  let mockCtx: { createLinearGradient: jest.Mock };

  beforeEach(async () => {
    MockChart.mockClear();

    mockCtx = {
      createLinearGradient: jest.fn().mockReturnValue({
        addColorStop: jest.fn(),
      }),
    };

    // jsdom no implementa getContext; lo reemplazamos para que updateChart avance.
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      mockCtx as unknown as CanvasRenderingContext2D,
    );

    await TestBed.configureTestingModule({
      imports: [BitcoinChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BitcoinChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // crea la vista; data=[] → updateChart NO se llama
  });

  afterEach(() => {
    fixture.destroy();
    jest.restoreAllMocks();
  });

  // ── instanciación ────────────────────────────────────────────────────────

  it('debe instanciarse', () => {
    expect(component).toBeTruthy();
  });

  it('no crea gráfico al inicializar cuando los datos están vacíos', () => {
    expect(MockChart).not.toHaveBeenCalled();
  });

  // ── creación del gráfico ─────────────────────────────────────────────────

  it('crea un gráfico cuando se proporcionan datos', () => {
    fixture.componentRef.setInput('data', MOCK_DATA);
    TestBed.flushEffects();

    expect(MockChart).toHaveBeenCalledTimes(1);
  });

  it('pasa el contexto 2D del canvas al constructor de Chart', () => {
    fixture.componentRef.setInput('data', MOCK_DATA);
    TestBed.flushEffects();

    const [ctxArg] = MockChart.mock.calls[0] as [unknown];
    expect(ctxArg).toBe(mockCtx);
  });

  it('no crea gráfico cuando getContext devuelve null', () => {
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    fixture.componentRef.setInput('data', MOCK_DATA);
    TestBed.flushEffects();

    expect(MockChart).not.toHaveBeenCalled();
  });

  // ── destrucción / ciclo de vida ──────────────────────────────────────────

  it('destruye el gráfico anterior antes de crear uno nuevo', () => {
    fixture.componentRef.setInput('data', MOCK_DATA);
    TestBed.flushEffects();
    const firstInstance = MockChart.mock.results[0].value as { destroy: jest.Mock };

    // Segundo set de datos → debe destruir el primero y crear otro
    fixture.componentRef.setInput('data', [...MOCK_DATA]);
    TestBed.flushEffects();

    expect(firstInstance.destroy).toHaveBeenCalledTimes(1);
    expect(MockChart).toHaveBeenCalledTimes(2);
  });

  it('ngOnDestroy destruye el gráfico existente', () => {
    fixture.componentRef.setInput('data', MOCK_DATA);
    TestBed.flushEffects();
    const createdInstance = MockChart.mock.results[0].value as { destroy: jest.Mock };

    fixture.destroy();

    expect(createdInstance.destroy).toHaveBeenCalledTimes(1);
  });

  it('ngOnDestroy no lanza error cuando no existe gráfico', () => {
    expect(() => fixture.destroy()).not.toThrow();
  });

  // ── configuración del gráfico ────────────────────────────────────────────

  describe('config del gráfico', () => {
    let config: Record<string, unknown>;

    beforeEach(() => {
      fixture.componentRef.setInput('data', MOCK_DATA);
      TestBed.flushEffects();
      config = MockChart.mock.calls[0][1] as Record<string, unknown>;
    });

    it('usa tipo "line"', () => {
      expect(config['type']).toBe('line');
    });

    it('activa la opción responsive', () => {
      const options = config['options'] as Record<string, unknown>;
      expect(options['responsive']).toBe(true);
    });

    it('activa fill en el dataset', () => {
      const data = config['data'] as { datasets: Array<Record<string, unknown>> };
      expect(data.datasets[0]['fill']).toBe(true);
    });

    it('genera tantas etiquetas como puntos de datos', () => {
      const data = config['data'] as { labels: unknown[]; datasets: Array<{ data: unknown[] }> };
      expect(data.labels).toHaveLength(MOCK_DATA.length);
      expect(data.datasets[0].data).toHaveLength(MOCK_DATA.length);
    });

    it('las etiquetas de tiempo son cadenas no vacías', () => {
      const data = config['data'] as { labels: string[] };
      data.labels.forEach((label) => {
        expect(typeof label).toBe('string');
        expect(label.length).toBeGreaterThan(0);
      });
    });

    it('los precios del dataset coinciden con los datos de entrada', () => {
      const data = config['data'] as { datasets: Array<{ data: number[] }> };
      expect(data.datasets[0].data).toEqual(MOCK_DATA.map((d) => d.price));
    });
  });

  // ── colores por tema ─────────────────────────────────────────────────────

  describe('colores según el tema', () => {
    it('usa el color de línea del tema dark (#fbbf24)', () => {
      fixture.componentRef.setInput('theme', 'dark');
      fixture.componentRef.setInput('data', MOCK_DATA);
      TestBed.flushEffects();

      const config = MockChart.mock.calls[0][1] as {
        data: { datasets: Array<{ borderColor: string }> };
      };
      expect(config.data.datasets[0].borderColor).toBe('#fbbf24');
    });

    it('usa el color de línea del tema light (#d97706)', () => {
      fixture.componentRef.setInput('theme', 'light');
      fixture.componentRef.setInput('data', MOCK_DATA);
      TestBed.flushEffects();

      const config = MockChart.mock.calls[0][1] as {
        data: { datasets: Array<{ borderColor: string }> };
      };
      expect(config.data.datasets[0].borderColor).toBe('#d97706');
    });

    it('cambia los colores cuando el tema cambia de dark a light', () => {
      fixture.componentRef.setInput('theme', 'dark');
      fixture.componentRef.setInput('data', MOCK_DATA);
      TestBed.flushEffects();
      MockChart.mockClear();

      fixture.componentRef.setInput('theme', 'light');
      TestBed.flushEffects();

      const config = MockChart.mock.calls[0][1] as {
        data: { datasets: Array<{ borderColor: string }> };
      };
      expect(config.data.datasets[0].borderColor).toBe('#d97706');
    });
  });

  // ── callbacks de Chart.js ────────────────────────────────────────────────

  describe('tooltip.callbacks.label', () => {
    let labelCallback: (ctx: { parsed: { y: number | null } }) => string;

    beforeEach(() => {
      fixture.componentRef.setInput('data', MOCK_DATA);
      TestBed.flushEffects();
      const config = MockChart.mock.calls[0][1] as {
        options: {
          plugins: {
            tooltip: { callbacks: { label: (ctx: { parsed: { y: number | null } }) => string } };
          };
        };
      };
      labelCallback = config.options.plugins.tooltip.callbacks.label;
    });

    it('formatea el precio con símbolo $ y separador de miles', () => {
      const result = labelCallback({ parsed: { y: 74000 } });
      expect(result).toContain('$');
      expect(result).toContain('74,000');
    });

    it('devuelve cadena vacía cuando el valor es null', () => {
      expect(labelCallback({ parsed: { y: null } })).toBe('');
    });

    it('devuelve cadena vacía cuando el valor es undefined', () => {
      expect(labelCallback({ parsed: { y: undefined as unknown as null } })).toBe('');
    });
  });

  describe('y-axis ticks.callback', () => {
    it('formatea el valor del eje Y con símbolo $ y separador de miles', () => {
      fixture.componentRef.setInput('data', MOCK_DATA);
      TestBed.flushEffects();
      const config = MockChart.mock.calls[0][1] as {
        options: { scales: { y: { ticks: { callback: (v: number) => string } } } };
      };
      const result = config.options.scales.y.ticks.callback(74000);
      expect(result).toContain('$');
      expect(result).toContain('74,000');
    });
  });
});
