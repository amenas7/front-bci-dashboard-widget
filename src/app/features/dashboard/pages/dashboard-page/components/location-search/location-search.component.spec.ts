import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { LocationSearchComponent } from './location-search.component';
import type { LocationSearchEvent } from '../../models/location-search.model';

// ─── helpers ─────────────────────────────────────────────────────────────────

/** Accede a miembros protected/private sin forzar el tipo en cada prueba. */
function ctrl(c: LocationSearchComponent): Record<string, unknown> {
  return c as unknown as Record<string, unknown>;
}

// ─── suite ───────────────────────────────────────────────────────────────────

describe('LocationSearchComponent', () => {
  let fixture: ComponentFixture<LocationSearchComponent>;
  let component: LocationSearchComponent;
  let emittedEvents: LocationSearchEvent[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationSearchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationSearchComponent);
    component = fixture.componentInstance;

    emittedEvents = [];
    component.locationChange.subscribe((e) => emittedEvents.push(e));
  });

  afterEach(() => {
    fixture.destroy();
    jest.clearAllMocks();
  });

  // ── instanciación ────────────────────────────────────────────────────────

  it('debe instanciarse', () => {
    expect(component).toBeTruthy();
  });

  it('el control de ubicación tiene validators required y minLength(2)', () => {
    // Sin detectChanges: el efecto no ha corrido aún → valor='' → inválido
    const control = ctrl(component)['locationControl'] as { errors: unknown; invalid: boolean };
    expect(control.invalid).toBe(true);
    expect(control.errors?.['required']).toBeTruthy();
  });

  // ── efecto de inicialización ─────────────────────────────────────────────

  describe('efecto de inicialización', () => {
    it('emite locationChange con el valor inicial "Lima" en la primera detección', () => {
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(emittedEvents).toHaveLength(1);
      expect(emittedEvents[0]).toEqual({ location: 'Lima' });
    });

    it('establece el valor del control con el initialValue recibido', () => {
      fixture.componentRef.setInput('initialValue', 'Madrid');
      fixture.detectChanges();
      TestBed.flushEffects();

      const control = ctrl(component)['locationControl'] as { value: string };
      expect(control.value).toBe('Madrid');
    });

    it('no emite cuando el initialValue tiene menos de 2 caracteres', () => {
      fixture.componentRef.setInput('initialValue', 'A');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(emittedEvents).toHaveLength(0);
    });

    it('no emite cuando el initialValue es cadena vacía', () => {
      fixture.componentRef.setInput('initialValue', '');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(emittedEvents).toHaveLength(0);
    });

    it('trimea el valor inicial antes de emitir', () => {
      fixture.componentRef.setInput('initialValue', '  Tokyo  ');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(emittedEvents[0]).toEqual({ location: 'Tokyo' });
    });

    it('no re-emite si initialValue cambia después de la inicialización (isInitialized guard)', () => {
      fixture.detectChanges();
      TestBed.flushEffects();
      emittedEvents.length = 0;

      fixture.componentRef.setInput('initialValue', 'Paris');
      TestBed.flushEffects();

      expect(emittedEvents).toHaveLength(0);
    });
  });

  // ── validación del FormControl ───────────────────────────────────────────

  describe('validación del FormControl', () => {
    beforeEach(() => {
      fixture.detectChanges();
      TestBed.flushEffects();
    });

    it('es inválido y tiene error required cuando el valor es vacío', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('');

      expect(control.invalid).toBe(true);
      expect(control.errors?.['required']).toBeTruthy();
    });

    it('es inválido y tiene error minlength cuando el valor tiene 1 carácter', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('A');

      expect(control.invalid).toBe(true);
      expect(control.errors?.['minlength']).toBeTruthy();
    });

    it('es válido cuando el valor tiene 2 o más caracteres', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('AB');

      expect(control.valid).toBe(true);
    });
  });

  // ── hasValidationError ───────────────────────────────────────────────────

  describe('hasValidationError', () => {
    beforeEach(() => {
      fixture.detectChanges();
      TestBed.flushEffects();
    });

    it('es false cuando el control es inválido pero no está dirty ni touched', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('');

      expect((ctrl(component)['hasValidationError'] as () => boolean)()).toBe(false);
    });

    it('es true cuando el control es inválido y isDirty es true', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      // markAsDirty: el tap del pipe propagará dirty=true al signal isDirty
      control.markAsDirty();
      control.setValue('');

      expect((ctrl(component)['hasValidationError'] as () => boolean)()).toBe(true);
    });

    it('es true cuando el control es inválido y isTouched es true', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.markAsTouched();
      control.setValue('');
      // isTouched es actualizado por el tap solo cuando el control está touched
      (ctrl(component)['isTouched'] as { set: (v: boolean) => void }).set(true);

      expect((ctrl(component)['hasValidationError'] as () => boolean)()).toBe(true);
    });

    it('es false cuando el control es válido aunque esté dirty', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.markAsDirty();
      control.setValue('Lima');

      expect((ctrl(component)['hasValidationError'] as () => boolean)()).toBe(false);
    });
  });

  // ── validationErrorMessage ───────────────────────────────────────────────

  describe('validationErrorMessage', () => {
    beforeEach(() => {
      fixture.detectChanges();
      TestBed.flushEffects();
    });

    it('devuelve null cuando el control no tiene errores', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.markAsDirty();
      control.setValue('Lima');

      expect((ctrl(component)['validationErrorMessage'] as () => string | null)()).toBeNull();
    });

    it('devuelve null cuando hay error pero hasValidationError es false (no dirty ni touched)', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      // No markAsDirty: el tap dejará isDirty en false → hasValidationError = false
      control.setValue('');

      expect((ctrl(component)['validationErrorMessage'] as () => string | null)()).toBeNull();
    });

    it('devuelve "La ciudad es requerida" para error required', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      // markAsDirty antes de setValue: el tap preserva dirty=true → hasValidationError=true
      control.markAsDirty();
      control.setValue('');

      expect((ctrl(component)['validationErrorMessage'] as () => string | null)()).toBe(
        'La ciudad es requerida',
      );
    });

    it('devuelve "Ingresa al menos 2 caracteres" para error minlength', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.markAsDirty();
      control.setValue('A');

      expect((ctrl(component)['validationErrorMessage'] as () => string | null)()).toBe(
        'Ingresa al menos 2 caracteres',
      );
    });
  });

  // ── valueChanges con debounce ────────────────────────────────────────────

  describe('valueChanges con debounce (500ms)', () => {
    beforeEach(() => {
      fixture.detectChanges();
      TestBed.flushEffects();
      emittedEvents.length = 0; // resetear eventos del efecto de inicialización
    });

    it('emite locationChange tras 500ms con un valor válido', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('Madrid');
      tick(500);

      expect(emittedEvents).toHaveLength(1);
      expect(emittedEvents[0]).toEqual({ location: 'Madrid' });
    }));

    it('trimea el valor antes de emitir', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('  Paris  ');
      tick(500);

      expect(emittedEvents[0]).toEqual({ location: 'Paris' });
    }));

    it('no emite si el valor tiene menos de 2 caracteres tras trimear', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('A');
      tick(500);

      expect(emittedEvents).toHaveLength(0);
    }));

    it('no emite si el valor es solo espacios en blanco', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('   ');
      tick(500);

      expect(emittedEvents).toHaveLength(0);
    }));

    it('no emite antes de que pasen los 500ms de debounce', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('Tokyo');
      tick(499);

      expect(emittedEvents).toHaveLength(0);

      tick(1);
      expect(emittedEvents).toHaveLength(1);
    }));

    it('consolida múltiples pulsaciones en una sola emisión (debounce)', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('To');
      tick(200);
      control.setValue('Tok');
      tick(200);
      control.setValue('Tokyo');
      tick(500);

      expect(emittedEvents).toHaveLength(1);
      expect(emittedEvents[0]).toEqual({ location: 'Tokyo' });
    }));

    it('no re-emite el mismo valor (distinctUntilChanged)', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('Lima');
      tick(500);
      expect(emittedEvents).toHaveLength(1);

      control.setValue('Lima');
      tick(500);
      expect(emittedEvents).toHaveLength(1); // sin nueva emisión
    }));

    it('sí emite cuando el valor cambia a otro diferente', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('Lima');
      tick(500);
      control.setValue('Madrid');
      tick(500);

      expect(emittedEvents).toHaveLength(2);
      expect(emittedEvents[1]).toEqual({ location: 'Madrid' });
    }));

    it('actualiza isDirty cuando el control se marca como dirty', fakeAsync(() => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.markAsDirty();
      control.setValue('Lima');
      tick(500);

      expect((ctrl(component)['isDirty'] as () => boolean)()).toBe(true);
    }));
  });

  // ── triggerInitialSearch ─────────────────────────────────────────────────

  describe('triggerInitialSearch', () => {
    it('emite cuando el control tiene un valor válido y el componente no está inicializado', () => {
      // Antes de detectChanges el efecto no ha corrido: isInitialized = false
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('Lima', { emitEvent: false });

      component.triggerInitialSearch();

      expect(emittedEvents).toHaveLength(1);
      expect(emittedEvents[0]).toEqual({ location: 'Lima' });
    });

    it('no emite cuando el componente ya está inicializado', () => {
      fixture.detectChanges();
      TestBed.flushEffects();
      emittedEvents.length = 0;

      component.triggerInitialSearch();

      expect(emittedEvents).toHaveLength(0);
    });

    it('no emite cuando el control tiene menos de 2 caracteres (valor por defecto vacío)', () => {
      // Sin detectChanges: control tiene '' y no está inicializado
      component.triggerInitialSearch();

      expect(emittedEvents).toHaveLength(0);
    });
  });

  // ── input isSearching (template) ─────────────────────────────────────────

  describe('input isSearching', () => {
    beforeEach(() => {
      fixture.detectChanges();
      TestBed.flushEffects();
    });

    it('muestra el spinner cuando isSearching es true', () => {
      fixture.componentRef.setInput('isSearching', true);
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('.search__spinner');
      expect(spinner).not.toBeNull();
    });

    it('no muestra el spinner cuando isSearching es false', () => {
      fixture.componentRef.setInput('isSearching', false);
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('.search__spinner');
      expect(spinner).toBeNull();
    });
  });

  // ── hasValidationError en template ───────────────────────────────────────

  describe('mensaje de error en template', () => {
    beforeEach(() => {
      fixture.detectChanges();
      TestBed.flushEffects();
    });

    it('muestra el mensaje de error cuando hasValidationError es true', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('');
      (ctrl(component)['isDirty'] as { set: (v: boolean) => void }).set(true);
      fixture.detectChanges();

      const errorEl = fixture.nativeElement.querySelector('.search__error');
      expect(errorEl).not.toBeNull();
      expect(errorEl.textContent.trim()).toBe('La ciudad es requerida');
    });

    it('no muestra el mensaje de error cuando el control es válido', () => {
      const control = ctrl(component)['locationControl'] as import('@angular/forms').FormControl;
      control.setValue('Lima');
      fixture.detectChanges();

      const errorEl = fixture.nativeElement.querySelector('.search__error');
      expect(errorEl).toBeNull();
    });
  });
});
