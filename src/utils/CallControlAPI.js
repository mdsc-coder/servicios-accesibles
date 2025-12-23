// src/utils/CallControlAPI.js
const API_URL = 'https://esemasaccessible.com/api/call_control.php';

class CallControlAPI {
  // startCall puede recibir (callType, room, by) o ({ callType, room, by })
  async startCall(...args) {
    let callType, room, by;
    if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null) {
      ({ callType, room, by = 'user' } = args[0]);
    } else {
      [callType, room, by = 'user'] = args;
    }

    console.log('📞 MYSQL → startCall', { callType, room, by });

    if (!callType) {
      throw new Error('startCall: callType requerido (cliente). Llama startCall({callType, room, by}) o startCall(callType, room, by).');
    }

    // -- Enviamos varias variantes para compatibilidad con distintos backends --
    const payload = {
      action: 'start',
      callType,                 // camelCase
      call_type: callType,      // snake_case (por si el backend espera esto)
      room,
      by,
      data: {                   // wrapper adicional por si el backend busca dentro de data
        callType,
        call_type: callType,
        room,
        by
      }
    };

    try {
      console.log('📞 MYSQL → request body', payload);

      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const text = await res.text();
      let json;
      try {
        json = JSON.parse(text);
      } catch (e) {
        console.error('📞 MYSQL → respuesta NO JSON:', text);
        throw new Error(`Respuesta inesperada del servidor: ${text}`);
      }

      console.log('📞 MYSQL → startCall resp', json);

      if (!json.success) {
        throw new Error(json.error || 'Error iniciando llamada (respuesta del servidor)');
      }

      return json;
    } catch (err) {
      console.error('📞 MYSQL → startCall ERROR', err);
      throw err;
    }
  }

  // endCall admite (callType, by) o ({ callType, by })
  async endCall(...args) {
    let callType, by;
    if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null) {
      ({ callType, by = 'asesor' } = args[0]);
    } else {
      [callType, by = 'asesor'] = args;
    }

    console.log('🛑 MYSQL → endCall', { callType, by });

    if (!callType) {
      throw new Error('endCall: callType requerido (cliente).');
    }

    const payload = {
      action: 'end',
      callType,
      call_type: callType,
      by,
      data: {
        callType,
        call_type: callType,
        by
      }
    };

    try {
      console.log('🛑 MYSQL → request body', payload);

      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const text = await res.text();
      let json;
      try {
        json = JSON.parse(text);
      } catch (e) {
        console.error('🛑 MYSQL → respuesta NO JSON:', text);
        throw new Error(`Respuesta inesperada del servidor: ${text}`);
      }

      console.log('🛑 MYSQL → endCall resp', json);

      if (!json.success) {
        throw new Error(json.error || 'Error terminando llamada (respuesta del servidor)');
      }

      return json;
    } catch (err) {
      console.error('🛑 MYSQL → endCall ERROR', err);
      throw err;
    }
  }

  startPolling(callType, onResult, interval = 5000) {
    console.log('🔄 MYSQL → startPolling', callType);

    this.stopPolling(callType);
    this._pollingTimers = this._pollingTimers || {};

    this._pollingTimers[callType] = setInterval(async () => {
      try {
        const url = `${API_URL}?action=status&callType=${encodeURIComponent(callType)}&call_type=${encodeURIComponent(callType)}`;
        const res = await fetch(url, { method: 'GET' });

        if (!res.ok) {
          const txt = await res.text().catch(()=>'<no body>');
          console.error('❌ Polling non-ok response', res.status, txt);
          return;
        }

        const text = await res.text();
        let json;
        try {
          json = JSON.parse(text);
        } catch (e) {
          console.error('❌ Polling respuesta NO JSON:', text);
          return;
        }

        if (json.success && typeof onResult === 'function') {
          onResult(json.shouldEnd === true);
        }
      } catch (err) {
        console.error('❌ Polling error', err);
      }
    }, interval);
  }

  stopPolling(callType) {
    if (this._pollingTimers && this._pollingTimers[callType]) {
      clearInterval(this._pollingTimers[callType]);
      delete this._pollingTimers[callType];
      console.log('⏹️ MYSQL → stopPolling', callType);
    }
  }
}

export default new CallControlAPI();
