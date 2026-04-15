import { TestBed, ComponentFixture } from '@angular/core/testing';
import NotFoundPageComponent from './not-found-page.component';

// ─── suite ───────────────────────────────────────────────────────────────────

describe('NotFoundPageComponent', () => {
  let fixture: ComponentFixture<NotFoundPageComponent>;
  let component: NotFoundPageComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFoundPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NotFoundPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ── instanciación ────────────────────────────────────────────────────────

  it('debe instanciarse', () => {
    expect(component).toBeTruthy();
  });

  // ── template ─────────────────────────────────────────────────────────────

  describe('template', () => {
    it('muestra el código "404"', () => {
      const el: HTMLElement = fixture.nativeElement.querySelector('.not-found__code');
      expect(el).not.toBeNull();
      expect(el.textContent?.trim()).toBe('404');
    });

    it('muestra el título "Página no encontrada"', () => {
      const el: HTMLElement = fixture.nativeElement.querySelector('.not-found__title');
      expect(el).not.toBeNull();
      expect(el.textContent?.trim()).toBe('Página no encontrada');
    });

    it('renderiza el divisor decorativo', () => {
      const divider = fixture.nativeElement.querySelector('.not-found__divider');
      expect(divider).not.toBeNull();
    });

    it('muestra una descripción de error no vacía', () => {
      const desc: HTMLElement = fixture.nativeElement.querySelector('.not-found__description');
      expect(desc).not.toBeNull();
      expect(desc.textContent?.trim().length).toBeGreaterThan(0);
    });

    it('renderiza el botón con texto "Ir al inicio"', () => {
      const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.not-found__btn');
      expect(btn).not.toBeNull();
      expect(btn.textContent?.trim()).toContain('Ir al inicio');
    });

    it('el botón tiene type="button"', () => {
      const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.not-found__btn');
      expect(btn.type).toBe('button');
    });

    it('el botón contiene un icono SVG de casa', () => {
      const btn = fixture.nativeElement.querySelector('.not-found__btn');
      const svg = btn?.querySelector('svg');
      expect(svg).not.toBeNull();
    });
  });

  // ── goHome ───────────────────────────────────────────────────────────────

  describe('goHome', () => {
    beforeEach(() => {
      Object.defineProperty(window, 'location', {
        writable: true,
        value: { href: 'http://localhost:9000/dashboard' },
      });
    });

    it('asigna "/" a window.location.href', () => {
      component.goHome();

      expect(window.location.href).toBe('/');
    });

    it('el clic en el botón invoca goHome()', () => {
      const spy = jest.spyOn(component, 'goHome');
      const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.not-found__btn');

      btn.click();

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('el clic en el botón redirige a "/"', () => {
      const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.not-found__btn');

      btn.click();

      expect(window.location.href).toBe('/');
    });
  });
});
