// src/services/PHPService.js
const API_BASE = "https://esemasaccessible.com/api";

export const PHPService = {

  // ======================
  // NOTIFICACIONES
  // ======================
  async sendNotification(callType, room, userData = {}) {
    try {
      const payload = {
        type: `call_${callType}`,
        callType,
        room,
        data: {
          ...userData,
          timestamp: new Date().toISOString(),
          device: /Mobi/i.test(navigator.userAgent) ? "mobile" : "desktop",
          userAgent: navigator.userAgent
        }
      };

      const res = await fetch(`${API_BASE}/notifications.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      return await res.json();
    } catch (e) {
      console.error("PHPService.sendNotification error:", e);
      throw e;
    }
  },

  async getPendingNotifications() {
    try {
      const res = await fetch(`${API_BASE}/notifications_get.php?status=pending`);
      return await res.json();
    } catch (e) {
      console.error("PHPService.getPendingNotifications error:", e);
      return [];
    }
  },

  async markAsAttended(id) {
    try {
      const res = await fetch(`${API_BASE}/notification_attend.php?id=${encodeURIComponent(id)}`);
      return await res.json();
    } catch (e) {
      console.error("PHPService.markAsAttended error:", e);
      throw e;
    }
  },

  // ======================
  // NOTICIAS
  // ======================
  async getNews(limit = 2) {
    try {
      const res = await fetch(`${API_BASE}/news.php?limit=${limit}`);
      return await res.json();
    } catch (e) {
      console.error("PHPService.getNews error:", e);
      return [];
    }
  },

  async saveNews({ id, title, description, audioFile }) {
    try {
      const form = new FormData();
      if (id) form.append("id", id);
      form.append("title", title);
      form.append("description", description);
      if (audioFile) form.append("audio", audioFile);

      const res = await fetch(`${API_BASE}/news.php`, {
        method: "POST",
        body: form
      });

      return await res.json();
    } catch (e) {
      console.error("PHPService.saveNews error:", e);
      throw e;
    }
  }
};

export default PHPService;
