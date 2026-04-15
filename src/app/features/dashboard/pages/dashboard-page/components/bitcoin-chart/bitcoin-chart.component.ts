import {
  Component,
  ElementRef,
  viewChild,
  input,
  effect,
  OnDestroy,
} from '@angular/core';
import {
  Chart,
  ChartConfiguration,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

// Registrar componentes de Chart.js
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler,
);

export interface BitcoinHistoricalData {
  timestamp: number;
  price: number;
}

/**
 * Componente para visualizar el precio histórico de Bitcoin usando Chart.js.
 * Responsive y accesible.
 */
@Component({
  selector: 'app-bitcoin-chart',
  standalone: true,
  templateUrl: './bitcoin-chart.component.html',
  styleUrl: './bitcoin-chart.component.scss',
})
export class BitcoinChartComponent implements OnDestroy {
  /** Datos históricos del precio de Bitcoin */
  readonly data = input<BitcoinHistoricalData[]>([]);
  
  /** Modo de tema actual */
  readonly theme = input<'light' | 'dark'>('dark');

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('chartCanvas');
  private chart: Chart | null = null;

  constructor() {
    // Actualizar gráfico cuando cambien los datos o el tema
    effect(() => {
      const historicalData = this.data();
      const currentTheme = this.theme();
      
      if (historicalData.length > 0) {
        this.updateChart(historicalData, currentTheme);
      }
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private updateChart(data: BitcoinHistoricalData[], theme: 'light' | 'dark'): void {
    const canvas = this.canvasRef().nativeElement;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return;
    }

    // Destruir gráfico anterior si existe
    this.chart?.destroy();

    // Preparar datos
    const labels = data.map((d) => this.formatTimestamp(d.timestamp));
    const prices = data.map((d) => d.price);

    // Colores según tema
    const isDark = theme === 'dark';
    const textColor = isDark ? '#e8eefc' : '#0f172a';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const lineColor = isDark ? '#fbbf24' : '#d97706';
    const gradientStart = isDark ? 'rgba(251, 191, 36, 0.3)' : 'rgba(217, 119, 6, 0.3)';
    const gradientEnd = isDark ? 'rgba(251, 191, 36, 0)' : 'rgba(217, 119, 6, 0)';

    // Crear gradiente
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, gradientStart);
    gradient.addColorStop(1, gradientEnd);

    // Configuración del gráfico
    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Precio USD',
            data: prices,
            borderColor: lineColor,
            backgroundColor: gradient,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 5,
            pointBackgroundColor: lineColor,
            pointBorderColor: isDark ? '#0b1220' : '#ffffff',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: isDark ? 'rgba(18, 28, 48, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            titleColor: textColor,
            bodyColor: textColor,
            borderColor: gridColor,
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                if (value === null || value === undefined) {
                  return '';
                }
                return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: gridColor,
              display: false,
            },
            ticks: {
              color: textColor,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 6,
            },
          },
          y: {
            grid: {
              color: gridColor,
            },
            ticks: {
              color: textColor,
              callback: (value) => {
                return `$${Number(value).toLocaleString('en-US')}`;
              },
            },
          },
        },
      },
    };

    // Crear gráfico
    this.chart = new Chart(ctx, config);
  }

  private formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('es-PE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
    });
  }
}
