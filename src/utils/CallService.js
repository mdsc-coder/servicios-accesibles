// src/utils/CallService.js

const API_BASE = 'https://esemasaccessible.com/api';

const CallService = {
  async notifyCall(type) {
    try {
      const payload = {
        type: `call_${type}`,
        callType: type,
        room: type === 'citas'
          ? 'servicios-accesibles'
          : 'servicios-accesibles-pqrsf',
        data: {
          userAgent: navigator.userAgent.substring(0, 120),
          device: /Mobile/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
          timestamp: new Date().toISOString()
        }
      };

      const res = await fetch(`${API_BASE}/notifications.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      console.log('📨 Notificación enviada:', json);
      return json.success === true;

    } catch (err) {
      console.error('❌ Error enviando notificación:', err);
      return false;
    }
  }
};

export default CallService;
