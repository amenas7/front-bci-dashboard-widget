import { Component, input, output, effect, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map, filter, tap } from 'rxjs';
import type { LocationSearchEvent } from '../../models/location-search.model';

/**
 * Componente de búsqueda de ubicación con validación y debounce usando Signals.
 * Emite eventos cuando el usuario ingresa una ubicación válida.
 */
@Component({
  selector: 'app-location-search',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './location-search.component.html',
  styleUrl: './location-search.component.scss',
})
export class LocationSearchComponent {
  /** Valor inicial del input */
  readonly initialValue = input<string>('Lima');
  
  /** Indica si hay una búsqueda en curso (controlado desde el padre) */
  readonly isSearching = input<boolean>(false);
  
  /** Evento emitido cuando se realiza una búsqueda válida */
  readonly locationChange = output<LocationSearchEvent>();

  protected readonly locationControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(2)],
  });

  // Convertir el estado del FormControl a signals
  private readonly controlValue = toSignal(this.locationControl.valueChanges, {
    initialValue: this.locationControl.value,
  });

  private readonly controlStatus = toSignal(this.locationControl.statusChanges, {
    initialValue: this.locationControl.status,
  });

  // Estado del control como signals derivados
  protected readonly isDirty = signal(false);
  protected readonly isTouched = signal(false);

  // Signals computados para validación
  protected readonly isInvalid = computed(() => {
    // Forzar reactividad con controlStatus
    this.controlStatus();
    return this.locationControl.invalid;
  });

  protected readonly hasValidationError = computed(() => {
    return this.isInvalid() && (this.isDirty() || this.isTouched());
  });

  protected readonly validationErrorMessage = computed(() => {
    const errors = this.locationControl.errors;
    if (!errors || !this.hasValidationError()) {
      return null;
    }
    
    if (errors['required']) {
      return 'La ciudad es requerida';
    }
    if (errors['minlength']) {
      return 'Ingresa al menos 2 caracteres';
    }
    return null;
  });

  private isInitialized = signal(false);

  constructor() {
    // Establecer valor inicial y emitir evento automáticamente
    effect(() => {
      const initial = this.initialValue();
      if (initial && !this.isInitialized()) {
        this.locationControl.setValue(initial, { emitEvent: false });
        
        // Emitir evento inicial automáticamente
        if (initial.trim().length >= 2) {
          this.locationChange.emit({ location: initial.trim() });
        }
        
        // Marcar como inicializado
        this.isInitialized.set(true);
      }
    }, { allowSignalWrites: true });

    // Escuchar cambios con debounce y validación usando signals
    this.locationControl.valueChanges
      .pipe(
        tap(() => {
          // Actualizar signals de estado
          this.isDirty.set(this.locationControl.dirty);
          this.isTouched.set(this.locationControl.touched);
        }),
        debounceTime(500),
        map((value) => value.trim()),
        distinctUntilChanged(),
        filter((location) => location.length >= 2),
        takeUntilDestroyed(),
      )
      .subscribe((location) => {
        this.locationChange.emit({ location });
      });
  }

  /**
   * Trigger inicial para cargar datos con el valor por defecto.
   * Se debe llamar desde el padre después de que el componente esté inicializado.
   * @deprecated Ya no es necesario, el componente emite automáticamente al inicializar
   */
  triggerInitialSearch(): void {
    const value = this.locationControl.value.trim();
    if (value.length >= 2 && !this.isInitialized()) {
      this.locationChange.emit({ location: value });
    }
  }
}
