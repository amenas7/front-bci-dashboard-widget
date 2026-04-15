/**
 * Contrato del agregado expuesto por el BFF.
 * Mantener alineado con `contracts/bff/dashboard-widget-bff.response.ts` del backend.
 */
export interface DashboardWidgetBffLocation {
  query: string;
  city: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  localTime: string | null;
}

export interface DashboardWidgetBffWeather {
  temperatureCelsius: number | null;
  temperatureFahrenheit: number | null;
  description: string | null;
  humidity: number | null;
  feelsLikeCelsius: number | null;
  windKph: number | null;
  windDirection: string | null;
  pressureMb: number | null;
  uvIndex: number | null;
  visibilityKm: number | null;
  cloudCoverage: number | null;
  isDay: boolean | null;
  lastUpdated: string | null;
}

export interface DashboardWidgetBffBitcoin {
  currency: 'USD';
  source: 'CoinDesk';
  market: 'ccix';
  instrument: 'BTC-USD';
  price: number;
  lastUpdateTs: number | null;
  change24h: number | null;
  changePercentage24h: number | null;
  high24h: number | null;
  low24h: number | null;
  volume24h: number | null;
  open24h: number | null;
}

export interface DashboardWidgetBffResponse {
  location: DashboardWidgetBffLocation;
  weather: DashboardWidgetBffWeather;
  bitcoin: DashboardWidgetBffBitcoin;
  fetchedAt: string;
}
