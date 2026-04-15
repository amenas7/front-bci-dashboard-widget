import { Component, inject } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { NotificationService } from '@shared/services/notification.service';

/**
 * Componente global para mostrar notificaciones toast.
 * Se debe incluir una sola vez en el layout principal.
 */
@Component({
  selector: 'app-notification-container',
  standalone: true,
  templateUrl: './notification-container.component.html',
  styleUrl: './notification-container.component.scss',
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateX(100%)', opacity: 0 })),
      ]),
    ]),
  ],
})
export class NotificationContainerComponent {
  protected readonly notificationService = inject(NotificationService);

  protected onClose(id: string): void {
    this.notificationService.remove(id);
  }
}
