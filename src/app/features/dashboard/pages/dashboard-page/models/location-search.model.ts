/**
 * Modelo de estado para el componente de búsqueda de ubicación.
 */
export interface LocationSearchState {
  /** Indica si hay una búsqueda en curso */
  isSearching: boolean;
  /** Mensaje de error de validación, si existe */
  validationError: string | null;
}

/**
 * Evento emitido cuando el usuario realiza una búsqueda válida.
 */
export interface LocationSearchEvent {
  /** Ubicación ingresada por el usuario */
  location: string;
}
