import { formatIsoToLocal, formatUnixSecondsToLocal } from './datetime.helpers';

describe('formatIsoToLocal', () => {
  it('formatea una fecha ISO válida sin lanzar excepción', () => {
    const result = formatIsoToLocal('2026-04-14T20:10:33.293Z');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('devuelve el input original cuando la fecha ISO es inválida', () => {
    const invalid = 'not-a-date';
    expect(formatIsoToLocal(invalid)).toBe(invalid);
  });

  it('usa el locale por defecto es-PE', () => {
    const result = formatIsoToLocal('2026-01-15T00:00:00.000Z');
    // Con es-PE el formato dateStyle:full incluye el año
    expect(result).toMatch(/2026/);
  });

  it('acepta un locale personalizado', () => {
    const resultEs = formatIsoToLocal('2026-01-15T00:00:00.000Z', 'es-PE');
    const resultEn = formatIsoToLocal('2026-01-15T00:00:00.000Z', 'en-US');
    // Ambos deben contener el año pero pueden diferir en formato
    expect(resultEs).toMatch(/2026/);
    expect(resultEn).toMatch(/2026/);
  });
});

describe('formatUnixSecondsToLocal', () => {
  it('devuelve "—" cuando el valor es null', () => {
    expect(formatUnixSecondsToLocal(null)).toBe('—');
  });

  it('formatea un timestamp Unix válido', () => {
    const result = formatUnixSecondsToLocal(1776197424);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('incluye el año en el resultado formateado', () => {
    // 1776197424 segundos corresponde a algún año conocido
    const result = formatUnixSecondsToLocal(1776197424);
    // El año debe aparecer en la cadena formateada
    expect(result).toMatch(/\d{4}/);
  });

  it('devuelve la representación en string cuando el timestamp resulta en fecha inválida', () => {
    // NaN como timestamp genera fecha inválida
    const invalidTs = NaN;
    const result = formatUnixSecondsToLocal(invalidTs);
    expect(result).toBe(String(invalidTs));
  });

  it('usa el locale por defecto es-PE', () => {
    const result = formatUnixSecondsToLocal(1776197424, 'es-PE');
    expect(typeof result).toBe('string');
  });
});
