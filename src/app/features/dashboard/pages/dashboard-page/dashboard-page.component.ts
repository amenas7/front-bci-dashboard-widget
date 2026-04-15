import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import jsPDF from 'jspdf';
import type { DashboardWidgetBffResponse } from '@features/dashboard/domain/models/dashboard-widget-bff.response';
import { formatIsoToLocal, formatUnixSecondsToLocal } from '@shared/utils/datetime.helpers';
import { DashboardBffApiService } from '@features/dashboard/domain/services/dashboard-bff-api.service';
import { ThemeService } from '@features/dashboard/domain/services/theme.service';
import { MFE_BASE_URL } from '@core/tokens/mfe-base-url.token';
import { NotificationService } from '@shared/services/notification.service';
import { LocationSearchComponent } from './components/location-search/location-search.component';
import { BitcoinChartComponent, type BitcoinHistoricalData } from './components/bitcoin-chart/bitcoin-chart.component';
import type { LocationSearchEvent } from './models/location-search.model';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [DecimalPipe, LocationSearchComponent, BitcoinChartComponent],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  host: {
    '[attr.data-theme]': 'themeService.theme()',
  },
})
export default class DashboardPageComponent {
  private readonly dashboardBff = inject(DashboardBffApiService);
  private readonly notificationService = inject(NotificationService);
  protected readonly mfeBaseUrl = inject(MFE_BASE_URL);
  protected readonly themeService = inject(ThemeService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly data = signal<DashboardWidgetBffResponse | null>(null);

  // Datos simulados del histórico de Bitcoin (últimas 24 horas)
  protected readonly bitcoinHistoricalData = signal<BitcoinHistoricalData[]>([]);

  protected onLocationChange(event: LocationSearchEvent): void {
    this.loading.set(true);
    this.error.set(null);

    this.dashboardBff
      .getAggregated(event.location)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (payload) => {
          this.data.set(payload);
          this.error.set(null);
          
          // Generar datos históricos simulados basados en el precio actual
          this.generateHistoricalData(payload.bitcoin.price);
        },
        error: () => {
          this.data.set(null);
          this.error.set(
            'No se pudo cargar el panel. Verifica que el BFF esté en ejecución y que CORS permita este origen.',
          );
        },
      });
  }

  /**
   * Genera datos históricos simulados para el gráfico de Bitcoin.
   * En producción, estos datos vendrían del BFF.
   */
  private generateHistoricalData(currentPrice: number): void {
    const now = Math.floor(Date.now() / 1000);
    const hoursToShow = 24;
    const data: BitcoinHistoricalData[] = [];

    for (let i = hoursToShow; i >= 0; i--) {
      const timestamp = now - i * 3600; // Cada hora
      // Simular variación de precio ±5%
      const variation = (Math.random() - 0.5) * 0.1;
      const price = currentPrice * (1 + variation);
      
      data.push({ timestamp, price });
    }

    this.bitcoinHistoricalData.set(data);
  }

  protected formatFetchedAt(iso: string): string {
    return formatIsoToLocal(iso);
  }

  protected formatIsoToLocal(iso: string): string {
    return formatIsoToLocal(iso);
  }

  protected formatPriceUpdated(ts: number | null): string {
    return formatUnixSecondsToLocal(ts);
  }

  protected getAssetUrl(path: string): string {
    return `${this.mfeBaseUrl}${path}`;
  }

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected exportReportPdf(): void {
    const currentData = this.data();
    if (!currentData) {
      this.notificationService.showWarning(
        'No hay datos para exportar. Realiza una búsqueda primero.',
      );
      return;
    }

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    let cursorY = 18;

    const addSectionTitle = (title: string): void => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(title, 14, cursorY);
      cursorY += 6;
      doc.setDrawColor(190, 190, 190);
      doc.line(14, cursorY, pageWidth - 14, cursorY);
      cursorY += 5;
    };

    const addField = (label: string, value: string): void => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`${label}:`, 14, cursorY);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 62, cursorY);
      cursorY += 5;

      if (cursorY > 275) {
        doc.addPage();
        cursorY = 18;
      }
    };

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Reporte Dashboard Financiero', 14, cursorY);
    cursorY += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString('es-PE')}`, 14, cursorY);
    cursorY += 10;

    addSectionTitle('Ubicacion');
    addField('Consulta', currentData.location.query || '—');
    addField('Ciudad', currentData.location.city ?? '—');
    addField('Region', currentData.location.region ?? '—');
    addField('Pais', currentData.location.country ?? '—');
    addField(
      'Coordenadas',
      currentData.location.latitude != null && currentData.location.longitude != null
        ? `${currentData.location.latitude}, ${currentData.location.longitude}`
        : '—',
    );
    addField('Zona horaria', currentData.location.timezone ?? '—');
    addField('Hora local', currentData.location.localTime ?? '—');

    cursorY += 3;
    addSectionTitle('Clima');
    addField(
      'Temperatura',
      currentData.weather.temperatureCelsius != null
        ? `${currentData.weather.temperatureCelsius} °C`
        : '—',
    );
    addField(
      'Sensacion termica',
      currentData.weather.feelsLikeCelsius != null
        ? `${currentData.weather.feelsLikeCelsius} °C`
        : '—',
    );
    addField('Descripcion', currentData.weather.description ?? '—');
    addField(
      'Momento del dia',
      currentData.weather.isDay === true
        ? 'Dia'
        : currentData.weather.isDay === false
          ? 'Noche'
          : '—',
    );
    addField(
      'Humedad',
      currentData.weather.humidity != null ? `${currentData.weather.humidity} %` : '—',
    );
    addField(
      'Viento',
      currentData.weather.windKph != null
        ? `${currentData.weather.windKph} km/h ${currentData.weather.windDirection ?? ''}`.trim()
        : '—',
    );
    addField(
      'Presion',
      currentData.weather.pressureMb != null ? `${currentData.weather.pressureMb} mb` : '—',
    );
    addField(
      'Visibilidad',
      currentData.weather.visibilityKm != null
        ? `${currentData.weather.visibilityKm} km`
        : '—',
    );
    addField(
      'Nubosidad',
      currentData.weather.cloudCoverage != null
        ? `${currentData.weather.cloudCoverage} %`
        : '—',
    );
    addField('Indice UV', currentData.weather.uvIndex != null ? String(currentData.weather.uvIndex) : '—');
    addField(
      'Actualizado',
      currentData.weather.lastUpdated ? this.formatIsoToLocal(currentData.weather.lastUpdated) : '—',
    );

    cursorY += 3;
    addSectionTitle('Bitcoin');
    addField('Moneda', currentData.bitcoin.currency);
    addField('Instrumento', currentData.bitcoin.instrument);
    addField('Precio actual', currentData.bitcoin.price.toFixed(2));
    addField(
      'Cambio 24h',
      currentData.bitcoin.change24h != null ? currentData.bitcoin.change24h.toFixed(2) : '—',
    );
    addField(
      'Cambio % 24h',
      currentData.bitcoin.changePercentage24h != null
        ? `${currentData.bitcoin.changePercentage24h.toFixed(2)} %`
        : '—',
    );
    addField(
      'Maximo 24h',
      currentData.bitcoin.high24h != null ? currentData.bitcoin.high24h.toFixed(2) : '—',
    );
    addField(
      'Minimo 24h',
      currentData.bitcoin.low24h != null ? currentData.bitcoin.low24h.toFixed(2) : '—',
    );
    addField(
      'Apertura 24h',
      currentData.bitcoin.open24h != null ? currentData.bitcoin.open24h.toFixed(2) : '—',
    );
    addField(
      'Volumen 24h',
      currentData.bitcoin.volume24h != null ? currentData.bitcoin.volume24h.toFixed(2) : '—',
    );
    addField('Mercado', currentData.bitcoin.market);
    addField('Fuente', currentData.bitcoin.source);
    addField(
      'Ultimo tick',
      currentData.bitcoin.lastUpdateTs != null
        ? this.formatPriceUpdated(currentData.bitcoin.lastUpdateTs)
        : '—',
    );

    const safeLocation = (currentData.location.query || 'reporte').replace(/\s+/g, '-').toLowerCase();
    const fileName = `dashboard-${safeLocation}-${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(fileName);
    this.notificationService.showSuccess('Reporte PDF exportado correctamente.');
  }
}
