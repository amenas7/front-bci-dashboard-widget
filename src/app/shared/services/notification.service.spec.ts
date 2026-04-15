import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('debe instanciarse', () => {
    expect(service).toBeTruthy();
  });

  it('inicia sin notificaciones activas', () => {
    expect(service.activeNotifications()).toEqual([]);
  });

  it('showError agrega una notificación de tipo error', () => {
    service.showError('Algo salió mal');
    const notifications = service.activeNotifications();
    expect(notifications).toHaveLength(1);
    expect(notifications[0].type).toBe('error');
    expect(notifications[0].message).toBe('Algo salió mal');
  });

  it('showSuccess agrega una notificación de tipo success', () => {
    service.showSuccess('Operación exitosa');
    const notif = service.activeNotifications()[0];
    expect(notif.type).toBe('success');
  });

  it('showInfo agrega una notificación de tipo info', () => {
    service.showInfo('Información relevante');
    const notif = service.activeNotifications()[0];
    expect(notif.type).toBe('info');
  });

  it('showWarning agrega una notificación de tipo warning', () => {
    service.showWarning('Advertencia');
    const notif = service.activeNotifications()[0];
    expect(notif.type).toBe('warning');
  });

  it('cada notificación tiene un id único', () => {
    service.showError('Error 1');
    service.showError('Error 2');
    const notifications = service.activeNotifications();
    expect(notifications[0].id).not.toBe(notifications[1].id);
  });

  it('remove elimina la notificación por id', () => {
    service.showError('Error temporal');
    const id = service.activeNotifications()[0].id;
    service.remove(id);
    expect(service.activeNotifications()).toHaveLength(0);
  });

  it('remove no falla si el id no existe', () => {
    expect(() => service.remove('id-inexistente')).not.toThrow();
  });

  it('la notificación se auto-elimina después de su duración', fakeAsync(() => {
    service.showError('Auto remove', 3000);
    expect(service.activeNotifications()).toHaveLength(1);
    tick(3000);
    expect(service.activeNotifications()).toHaveLength(0);
  }));

  it('múltiples notificaciones coexisten', () => {
    service.showError('Error');
    service.showSuccess('Éxito');
    service.showInfo('Info');
    expect(service.activeNotifications()).toHaveLength(3);
  });

  it('la duración por defecto de showError es 5000ms', fakeAsync(() => {
    service.showError('Error con duración por defecto');
    tick(4999);
    expect(service.activeNotifications()).toHaveLength(1);
    tick(1);
    expect(service.activeNotifications()).toHaveLength(0);
  }));

  it('la duración por defecto de showInfo es 4000ms', fakeAsync(() => {
    service.showInfo('Info con duración por defecto');
    tick(3999);
    expect(service.activeNotifications()).toHaveLength(1);
    tick(1);
    expect(service.activeNotifications()).toHaveLength(0);
  }));

  it('activeNotifications es readonly', () => {
    expect(
      (service.activeNotifications as unknown as { set?: unknown }).set,
    ).toBeUndefined();
  });
});
