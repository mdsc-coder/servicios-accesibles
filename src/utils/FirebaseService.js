const API_URL = 'https://esemasaccessible.com/api/notifications.php';

class NotificationService {

  async sendNotification(type, data) {
    console.log('📤 MYSQL → Enviando notificación', type, data);

    const payload = {
      action: 'create',
      type,                  // call_citas | call_pqrsf
      data,
      status: 'pending'
    };

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const json = await res.json();
    console.log('📥 MYSQL → Respuesta', json);

    if (!json.success) {
      throw new Error(json.error || 'Error guardando notificación');
    }

    return json;
  }

  async getPendingNotifications() {
    const res = await fetch(`${API_URL}?status=pending`);
    return await res.json();
  }

  async markAsAttended(id) {
    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update',
        id,
        status: 'attended'
      })
    });
  }

}

export default new NotificationService();
