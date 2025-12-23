// Servicio de notificaciones que usa Firebase para comunicación entre dispositivos
import firebaseService from './FirebaseService';

class NotificationService {
  constructor() {
    this.listeners = new Set();
    this.firebaseUnsubscribe = null;
    this.init();
  }

  init() {
    console.log('🔔 NotificationService - Iniciando con Firebase');
    
    try {
      // Escuchar notificaciones de Firebase en tiempo real
      this.firebaseUnsubscribe = firebaseService.listenForNotifications((notifications) => {
        console.log('📡 NotificationService - Notificaciones de Firebase:', notifications);
        
        // Notificar la más reciente de cada tipo
        const latestCitas = notifications.find(n => n.data?.callType === 'citas');
        const latestPqrsf = notifications.find(n => n.data?.callType === 'pqrsf');
        
        if (latestCitas) {
          this._notifyListeners(latestCitas);
        }
        if (latestPqrsf) {
          this._notifyListeners(latestPqrsf);
        }
      });
      
      // Intentar limpiar notificaciones viejas al iniciar
      setTimeout(() => {
        try {
          firebaseService.cleanOldNotifications().catch(e => {
            console.warn('⚠️ NotificationService - Error limpiando notificaciones viejas:', e);
          });
        } catch (error) {
          console.warn('⚠️ NotificationService - No se pudo limpiar notificaciones:', error);
        }
      }, 10000); // Esperar 10 segundos antes de limpiar
      
    } catch (error) {
      console.error('❌ NotificationService - Error inicializando Firebase:', error);
      console.log('🔄 NotificationService - Usando modo local como fallback');
    }
  }

  // Enviar notificación
  async sendNotification(type, data) {
    console.log('📢 NotificationService - Enviando notificación:', type, data);
    
    try {
      const notification = await firebaseService.sendNotification(`call_${type}`, data);
      console.log('✅ NotificationService - Notificación enviada a Firebase');
      return notification;
    } catch (error) {
      console.error('❌ NotificationService - Error enviando notificación a Firebase:', error);
      
      // Fallback a localStorage si Firebase falla
      return this._sendLocalNotification(type, data);
    }
  }

  // Fallback: enviar notificación local
  _sendLocalNotification(type, data) {
    console.log('🔄 NotificationService - Usando fallback local para notificación');
    
    const notification = {
      id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: `call_${type}`,
      data: data,
      timestamp: new Date().toISOString(),
      timestampDisplay: new Date().toLocaleTimeString(),
      device: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop',
      status: 'pending',
      source: 'local'
    };
    
    // Guardar en localStorage como fallback
    try {
      const notifications = JSON.parse(localStorage.getItem('notifications_fallback') || '[]');
      notifications.push(notification);
      localStorage.setItem('notifications_fallback', JSON.stringify(notifications));
      localStorage.setItem(`last_notification_${type}`, JSON.stringify(notification));
      
      console.log('✅ NotificationService - Notificación local guardada');
    } catch (error) {
      console.error('❌ NotificationService - Error guardando notificación local:', error);
    }
    
    // Notificar listeners locales
    this._notifyListeners(notification);
    
    return notification;
  }

  // Escuchar notificaciones
  listen(callback) {
    this.listeners.add(callback);
    
    return () => {
      this.listeners.delete(callback);
    };
  }

  // Notificar a todos los listeners
  _notifyListeners(notification) {
    console.log('🔔 NotificationService - Notificando', this.listeners.size, 'listeners');
    this.listeners.forEach(callback => {
      try {
        callback(notification);
      } catch (error) {
        console.error('❌ NotificationService - Error en listener:', error);
      }
    });
  }

  // Obtener notificaciones pendientes
  async getPendingNotifications() {
    try {
      // Intentar obtener de Firebase primero
      const firebaseNotifications = await firebaseService.getPendingNotifications();
      
      // Combinar con notificaciones locales (fallback)
      const localNotifications = this._getLocalNotifications();
      
      return [...firebaseNotifications, ...localNotifications];
    } catch (error) {
      console.error('❌ NotificationService - Error obteniendo notificaciones de Firebase:', error);
      // Si Firebase falla, usar solo locales
      return this._getLocalNotifications();
    }
  }

  // Obtener notificaciones locales
  _getLocalNotifications() {
    try {
      const notifications = JSON.parse(localStorage.getItem('notifications_fallback') || '[]');
      return notifications.filter(n => n.status === 'pending');
    } catch (error) {
      console.error('❌ NotificationService - Error obteniendo notificaciones locales:', error);
      return [];
    }
  }

  // Limpiar notificaciones
  async clearNotifications(type = null) {
    try {
      if (type) {
        console.log(`🧹 NotificationService - Limpiando notificaciones de tipo: ${type}`);
        
        // Limpiar de Firebase
        const notifications = await this.getPendingNotifications();
        const toDelete = notifications.filter(n => n.data?.callType === type);
        
        for (const notification of toDelete) {
          if (notification.source === 'local') {
            // Eliminar del localStorage
            const localNotifications = this._getLocalNotifications()
              .filter(n => n.id !== notification.id);
            localStorage.setItem('notifications_fallback', JSON.stringify(localNotifications));
          } else if (notification.id && !notification.source) {
            // Eliminar de Firebase
            await firebaseService.deleteNotification(notification.id);
          }
        }
      } else {
        console.log('🧹 NotificationService - Limpiando TODAS las notificaciones');
        
        // Limpiar locales
        localStorage.removeItem('notifications_fallback');
        
        // Limpiar Firebase
        await firebaseService.deleteAllNotifications();
      }
      
      console.log(`✅ NotificationService - Notificaciones limpiadas: ${type || 'todas'}`);
      
    } catch (error) {
      console.error('❌ NotificationService - Error limpiando notificaciones:', error);
    }
  }

  // Marcar como atendida
  async markAsAttended(notificationId) {
    try {
      await firebaseService.markAsAttended(notificationId);
      console.log('✅ NotificationService - Notificación marcada como atendida:', notificationId);
    } catch (error) {
      console.error('❌ NotificationService - Error marcando como atendida:', error);
    }
  }

  // Cerrar conexiones
  destroy() {
    if (this.firebaseUnsubscribe && typeof this.firebaseUnsubscribe === 'function') {
      this.firebaseUnsubscribe();
      console.log('🔌 NotificationService - Desconectado de Firebase');
    }
    this.listeners.clear();
  }
}

// Instancia singleton
const notificationService = new NotificationService();

// Limpiar al recargar la página
window.addEventListener('beforeunload', () => {
  notificationService.destroy();
});

export default notificationService;
