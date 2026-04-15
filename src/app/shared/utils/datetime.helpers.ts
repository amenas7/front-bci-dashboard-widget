/**
 * Funciones puras de presentación (sin dependencias de Angular).
 * Facilita pruebas unitarias y reutilización.
 */

export function formatIsoToLocal(iso: string, locale = 'es-PE'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeStyle: 'medium',
  }).format(d);
}

export function formatUnixSecondsToLocal(
  epochSeconds: number | null,
  locale = 'es-PE',
): string {
  if (epochSeconds == null) {
    return '—';
  }
  const ms = epochSeconds * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) {
    return String(epochSeconds);
  }
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(d);
}
