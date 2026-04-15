import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  duration: number;
}

/**
 * Servicio para mostrar notificaciones toast al usuario.
 * Gestiona el estado de notificaciones usando Signals.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly notifications = signal<Notification[]>([]);
  
  readonly activeNotifications = this.notifications.asReadonly();

  private idCounter = 0;

  /**
   * Muestra una notificación de error.
   */
  showError(message: string, duration = 5000): void {
    this.show('error', message, duration);
  }

  /**
   * Muestra una notificación de éxito.
   */
  showSuccess(message: string, duration = 5000): void {
    this.show('success', message, duration);
  }

  /**
   * Muestra una notificación informativa.
   */
  showInfo(message: string, duration = 4000): void {
    this.show('info', message, duration);
  }

  /**
   * Muestra una notificación de advertencia.
   */
  showWarning(message: string, duration = 4000): void {
    this.show('warning', message, duration);
  }

  /**
   * Muestra una notificación genérica.
   */
  private show(type: NotificationType, message: string, duration: number): void {
    const notification: Notification = {
      id: `notification-${++this.idCounter}`,
      type,
      message,
      duration,
    };

    // Agregar notificación
    this.notifications.update((notifications) => [...notifications, notification]);

    // Auto-remover después de la duración
    setTimeout(() => {
      this.remove(notification.id);
    }, duration);
  }

  /**
   * Remueve una notificación por ID.
   */
  remove(id: string): void {
    this.notifications.update((notifications) =>
      notifications.filter((n) => n.id !== id),
    );
  }
}
