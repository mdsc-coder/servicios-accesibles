const API_URL = 'https://esemasaccessible.com/api/notifications.php';

class NotificationService {

  async sendNotification(type, data) {
    console.log('📤 MYSQL → sendNotification', type, data);

    const payload = {
      action: 'create',
      type: type,
      data: {
        callType: data.callType,
        room: data.room,
        time: data.time,
        device: data.device,
        userAgent: data.userAgent,
        ip: data.ip,
        timestamp: data.timestamp
      }
    };

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const json = await res.json();
    console.log('📤 MYSQL → response', json);

    if (!json.success) {
      throw new Error(json.error || 'Error enviando notificación');
    }

    return json;
  }

  async getPendingNotifications() {
    const res = await fetch(`${API_URL}?action=list`);
    const json = await res.json();
    return json.notifications || [];
  }

  async markAsAttended(id) {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'attend',
        id
      })
    });

    const json = await res.json();
    if (!json.success) {
      throw new Error(json.error || 'Error marcando notificación');
    }

    return json;
  }

  listenForNotifications(callback, interval = 3000) {
    console.log('👂 MYSQL → polling notificaciones');

    const timer = setInterval(async () => {
      try {
        const list = await this.getPendingNotifications();
        callback(list);
      } catch (e) {
        console.error('❌ Error polling', e);
      }
    }, interval);

    return () => clearInterval(timer);
  }

  async testConnection() {
    try {
      const res = await fetch(`${API_URL}?action=ping`);
      const json = await res.json();
      return json.success === true;
    } catch {
      return false;
    }
  }
}

export default new NotificationService();
