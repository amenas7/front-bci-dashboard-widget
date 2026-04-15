import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

const STORAGE_KEY = 'dashboard-theme';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    // Reinicia matchMedia para que no interfiera entre tests
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe instanciarse', () => {
    expect(service).toBeTruthy();
  });

  it('devuelve "light" cuando localStorage está vacío y prefers-color-scheme es light', () => {
    expect(service.theme()).toBe('light');
  });

  it('carga el tema desde localStorage si existe', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const freshService = TestBed.inject(ThemeService);
    expect(freshService.theme()).toBe('dark');
  });

  it('toggle cambia de light a dark', () => {
    service.setTheme('light');
    service.toggle();
    expect(service.theme()).toBe('dark');
  });

  it('toggle cambia de dark a light', () => {
    service.setTheme('dark');
    service.toggle();
    expect(service.theme()).toBe('light');
  });

  it('toggle persiste el nuevo tema en localStorage', () => {
    service.setTheme('light');
    service.toggle();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it('setTheme actualiza el signal', () => {
    service.setTheme('dark');
    expect(service.theme()).toBe('dark');
    service.setTheme('light');
    expect(service.theme()).toBe('light');
  });

  it('setTheme persiste en localStorage', () => {
    service.setTheme('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it('theme es un signal readonly (no tiene .set expuesto)', () => {
    expect((service.theme as unknown as { set?: unknown }).set).toBeUndefined();
  });

  it('detecta prefers-color-scheme dark cuando localStorage está vacío', () => {
    localStorage.clear();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const darkService = TestBed.inject(ThemeService);
    expect(darkService.theme()).toBe('dark');
  });
});
