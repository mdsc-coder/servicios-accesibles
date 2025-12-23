import React, { useState, useEffect } from 'react';
// ya no usamos firebaseService
// import firebaseService from '../utils/FirebaseService';

const API_BASE = "https://esemasaccessible.com/api";

const FirebaseTest = () => {
  const [status, setStatus] = useState('Verificando...');
  const [testResult, setTestResult] = useState('');
  const [mysqlNotifications, setMysqlNotifications] = useState([]); // antes firebaseNotifications
  const [localNotifications, setLocalNotifications] = useState([]);
  const [mysqlConnected, setMysqlConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState(0);

  useEffect(() => {
    testConnection();
    loadAllNotifications();

    // Polling para "tiempo real" (3s)
    const poll = async () => {
      try {
        const res = await fetch(`${API_BASE}/notifications_get.php?status=pending`);
        const rows = await res.json();
        const mapped = (Array.isArray(rows) ? rows : []).map(n => ({
          id: n.id,
          type: `call_${n.call_type}`,
          status: n.status,
          data: n.user_data || n.data || {},
          timestampDisplay: n.created_at ? new Date(n.created_at).toLocaleTimeString() : new Date().toLocaleTimeString()
        }));
        setMysqlNotifications(mapped);
        setRealTimeUpdates(prev => prev + 1);
      } catch (e) {
        console.error("Polling error:", e);
      }
    };

    // start poll
    const interval = setInterval(poll, 3000);
    // run once immediately
    poll();

    // localStorage watcher (fallback)
    const checkLocalStorage = () => {
      try {
        const stored = localStorage.getItem('firebase_notifications');
        const parsed = stored ? JSON.parse(stored) : [];
        setLocalNotifications(parsed.filter(n => n.status === 'pending'));
      } catch (error) {
        console.error('Error cargando localStorage:', error);
      }
    };
    const lsInterval = setInterval(checkLocalStorage, 2000);
    checkLocalStorage();

    return () => {
      clearInterval(interval);
      clearInterval(lsInterval);
    };
  }, []);

  const testConnection = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/notifications_get.php?status=pending`);
      const data = await res.json();
      const ok = Array.isArray(data);
      setMysqlConnected(ok);
      setStatus(ok ? '✅ Conectado a MySQL (API)' : '⚠️ Usando localStorage como fallback');
    } catch (error) {
      console.error('testConnection error:', error);
      setStatus(`❌ Error: ${error.message}`);
      setMysqlConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const loadAllNotifications = async () => {
    try {
      // MySQL (API)
      const res = await fetch(`${API_BASE}/notifications_get.php?status=pending`);
      const rows = await res.json();
      const mapped = (Array.isArray(rows) ? rows : []).map(n => ({
        id: n.id,
        type: `call_${n.call_type}`,
        status: n.status,
        data: n.user_data || n.data || {},
        timestampDisplay: n.created_at ? new Date(n.created_at).toLocaleTimeString() : new Date().toLocaleTimeString()
      }));
      setMysqlNotifications(mapped);

      // localStorage fallback
      const stored = localStorage.getItem('firebase_notifications');
      const parsed = stored ? JSON.parse(stored) : [];
      setLocalNotifications(parsed.filter(n => n.status === 'pending'));
    } catch (error) {
      console.error('Error cargando notificaciones:', error);
    }
  };

  const sendRealFirebaseNotification = async (type) => {
    // ahora crea la notificación en MySQL vía API POST
    setLoading(true);
    setTestResult('');
    try {
      const payload = {
  action: 'create', // 🔴 ESTA LÍNEA ES LA CLAVE
  type: `call_${type}`,
  data: {
    callType: type,
    room: type === 'citas'
      ? 'servicios-accesibles'
      : 'servicios-accesibles-pqrsf',
    time: new Date().toLocaleTimeString(),
    device: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop',
    ip: '127.0.0.1',
    test: true,
    userAgent: navigator.userAgent.substring(0, 200)
  }
};

      const res = await fetch(`${API_BASE}/notifications.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await res.json();
      console.log('sendRealNotification resp:', j);
      if (j && (j.success === true || j.id)) {
        setTestResult(`✅ Notificación REAL enviada a MySQL: ${type.toUpperCase()} (id: $j.id || '(sin id)')})`);
        // voz accesible
        if ('speechSynthesis' in window) {
          const msg = new SpeechSynthesisUtterance(`Notificación de prueba enviada para ${type === 'citas' ? 'CITAS' : 'PQRSF'}`);
          msg.lang = 'es-ES';
          window.speechSynthesis.speak(msg);
        }
        // recargar lista
        setTimeout(loadAllNotifications, 800);
      } else {
        const msg = j && j.error ? j.error : JSON.stringify(j);
        setTestResult(`❌ Error: ${msg}`);
      }
    } catch (error) {
      console.error('Error enviando notificación:', error);
      setTestResult(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setTestResult(''), 6000);
    }
  };

  const sendLocalStorageNotification = (type) => {
    try {
      const testData = {
        callType: type,
        time: new Date().toLocaleTimeString(),
        room: type === 'citas' ? 'servicios-accesibles' : 'servicios-accesibles-pqrsf',
        device: 'test-device',
        ip: '127.0.0.1',
        test: true
      };

      const notificationId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newNotification = {
        id: notificationId,
        type: `call_${type}`,
        data: testData,
        timestamp: new Date().toISOString(),
        timestampDisplay: new Date().toLocaleTimeString(),
        status: 'pending',
        source: 'localStorage'
      };

      // Guardar en localStorage
      const notifications = JSON.parse(localStorage.getItem('firebase_notifications') || '[]');
      notifications.push(newNotification);
      localStorage.setItem('firebase_notifications', JSON.stringify(notifications.slice(-50)));

      // Además guardamos una notificación específica para el admin si lo necesita
      localStorage.setItem(`call_notification_${type}`, JSON.stringify({
        ...testData,
        notificationId,
        time: new Date().toLocaleTimeString()
      }));

      setTestResult(`✅ Notificación LOCAL creada: ${type.toUpperCase()}`);
      loadAllNotifications();
      setTimeout(() => setTestResult(''), 3000);
    } catch (error) {
      console.error(error);
      setTestResult(`❌ Error: ${error.message}`);
    }
  };

  const clearMysqlNotifications = async () => {
    // marcamos todas las pendientes como atendidas llamando notification_attend.php por cada id
    try {
      const res = await fetch(`${API_BASE}/notifications_get.php?status=pending`);
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        setTestResult('✅ No hay notificaciones pendientes para limpiar');
        return;
      }
      for (const r of rows) {
        try {
          await fetch(`${API_BASE}/notification_attend.php?id=${encodeURIComponent(r.id)}`);
        } catch (e) { console.warn('Error attend id', r.id, e); }
      }
      setTestResult('✅ MySQL: Todas las notificaciones pendientes marcadas como atendidas');
      loadAllNotifications();
    } catch (error) {
      console.error('clearMysqlNotifications error:', error);
      setTestResult(`❌ Error limpiando notificaciones: ${error.message}`);
    } finally {
      setTimeout(() => setTestResult(''), 4000);
    }
  };

  const clearLocalStorageNotifications = () => {
    try {
      localStorage.removeItem('firebase_notifications');
      localStorage.removeItem('call_notification_citas');
      localStorage.removeItem('call_notification_pqrsf');
      setLocalNotifications([]);
      setTestResult('✅ localStorage: Notificaciones limpiadas');
      setTimeout(() => setTestResult(''), 3000);
    } catch (error) {
      console.error(error);
      setTestResult(`❌ Error localStorage: ${error.message}`);
    }
  };

const markAsAttended = async (notificationId) => {
  try {
    if (!notificationId) throw new Error('ID no válido');

    const res = await fetch(`${API_BASE}/notifications.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'attend',
        id: notificationId
      })
    });

    const j = await res.json();
    console.log('markAsAttended resp:', j);

    if (!j.success) throw new Error(j.error || 'Error atendiendo');

    setTestResult(`✅ Notificación ${String(notificationId).substring(0, 12)} marcada como atendida`);
    loadAllNotifications();
    setTimeout(() => setTestResult(''), 3000);

  } catch (error) {
    console.error('markAsAttended error:', error);
    setTestResult(`❌ Error: ${error.message}`);
  }
};

  const openMysqlConsole = () => {
    // abrir endpoint de debugging (lista)
    window.open(`${API_BASE}/notifications_get.php?status=pending`, '_blank');
  };

  const verifyMysqlInfo = () => {
    alert(`Prueba de conexión a API: ${API_BASE}\nComprueba notifications_get.php y notifications.php en tu servidor.`);
  };

  return (
    <div className="firebase-test-container" style={{
      padding: '25px',
      background: '#f7fafc',
      borderRadius: '15px',
      margin: '20px 0',
      maxWidth: '1000px'
    }}>
      <h2>🧪 Prueba del Sistema de Notificaciones (MySQL)</h2>

      {/* Estado del sistema */}
      <div style={{
        marginBottom: '25px',
        padding: '20px',
        background: mysqlConnected ? '#c6f6d5' : '#fef3c7',
        borderRadius: '10px',
        border: `2px solid ${mysqlConnected ? '#38a169' : '#d97706'}`
      }}>
        <p><strong>Estado del sistema:</strong> {status}</p>
        <p><strong>Conexión MySQL (API):</strong> {mysqlConnected ? '✅ CONECTADO' : '❌ DESCONECTADO'}</p>
        <p><strong>Notificaciones MySQL:</strong> {mysqlNotifications.length}</p>
        <p><strong>Notificaciones localStorage:</strong> {localNotifications.length}</p>
        <p><strong>Actualizaciones tiempo real (poll):</strong> {realTimeUpdates}</p>
        <p><strong>Uso:</strong> {mysqlConnected ? 'MySQL (API) Real' : 'localStorage (fallback)'}</p>

        <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={testConnection} disabled={loading} style={btnStyle('#4299e1')}>🔄 Probar conexión</button>
          <button onClick={openMysqlConsole} style={btnStyle('#4C51BF')}>🔗 Abrir lista (API)</button>
          <button onClick={verifyMysqlInfo} style={btnStyle('#ed8936')}>🔧 Verificar info</button>
        </div>
      </div>

      {/* Botones de prueba */}
      <div style={{ marginBottom: '25px' }}>
        <h3>📤 Enviar notificaciones de prueba</h3>
        <p style={{ fontSize: '0.9rem', color: '#718096', marginBottom: '15px' }}>
          {mysqlConnected ?
            'Las notificaciones se enviarán a la API MySQL' :
            '⚠️ MySQL no disponible - Se usarán localStorage (fallback)'}
        </p>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '15px' }}>
          <div>
            <h4>API Real</h4>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={() => sendRealFirebaseNotification('citas')} disabled={loading} style={btnStyle('#4299e1')}>
                🔔 Enviar CITAS (API)
              </button>
              <button onClick={() => sendRealFirebaseNotification('pqrsf')} disabled={loading} style={btnStyle('#4C51BF')}>
                🔔 Enviar PQRSF (API)
              </button>
            </div>
          </div>

          <div>
            <h4>localStorage (Fallback)</h4>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={() => sendLocalStorageNotification('citas')} style={btnStyle('#718096')}>
                📦 Enviar CITAS (local)
              </button>
              <button onClick={() => sendLocalStorageNotification('pqrsf')} style={btnStyle('#718096')}>
                📦 Enviar PQRSF (local)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Resultado de prueba */}
      {testResult && (
        <div style={{
          background: testResult.includes('✅') ? '#c6f6d5' :
            testResult.includes('⚠️') ? '#fef3c7' : '#fed7d7',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: testResult.includes('✅') ? '2px solid #38a169' :
            testResult.includes('⚠️') ? '2px solid #d97706' : '2px solid #e53e3e'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>Resultado: {testResult}</p>
        </div>
      )}

      {/* Notificaciones MySQL (antes Firebase) */}
      {mysqlNotifications.length > 0 && (
        <div style={{ marginBottom: '25px' }}>
          <h3>📋 MySQL - Notificaciones ({mysqlNotifications.length})</h3>
          <div style={{
            maxHeight: '300px',
            overflowY: 'auto',
            background: 'white',
            padding: '15px',
            borderRadius: '10px',
            border: '2px solid #4299e1',
            marginTop: '10px'
          }}>
            {mysqlNotifications.map((notif, index) => (
              <div key={notif.id || index} style={{
                borderBottom: '1px solid #e2e8f0',
                padding: '12px 0',
                fontSize: '0.9rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 'bold', color: notif.type?.includes('citas') ? '#4299e1' : '#4C51BF' }}>
                      {notif.type?.includes('citas') ? 'CITAS' : 'PQRSF'}
                    </span>
                    <span style={{ marginLeft: '10px', color: '#718096' }}>
                      {notif.timestampDisplay || 'Sin hora'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{
                      color: notif.data?.test ? '#ed8936' : '#38a169',
                      fontSize: '0.8rem',
                      background: notif.data?.test ? '#fef3c7' : '#c6f6d5',
                      padding: '3px 8px',
                      borderRadius: '4px'
                    }}>
                      {notif.data?.test ? '🛠️ TEST' : '👤 REAL'}
                    </span>
                    <button onClick={() => markAsAttended(notif.id)} style={{
                      background: '#38a169',
                      color: 'white',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}>
                      ✅ Atender
                    </button>
                  </div>
                </div>

                {notif.data?.room && (
                  <div style={{ fontSize: '0.85rem', color: '#718096', marginTop: '5px' }}>
                    <div>Sala: {notif.data.room}</div>
                    <div>ID: {String(notif.id).substring(0, 12) || 'N/A'}</div>
                    <div>Fuente: {notif.data.source || 'API MySQL'}</div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '10px' }}>
            <button onClick={clearMysqlNotifications} style={btnStyle('#e53e3e')}>🗑️ Limpiar MySQL</button>
          </div>
        </div>
      )}

      {/* Notificaciones localStorage */}
      {localNotifications.length > 0 && (
        <div>
          <h3>📦 localStorage - Notificaciones ({localNotifications.length})</h3>
          <div style={{
            maxHeight: '200px',
            overflowY: 'auto',
            background: 'white',
            padding: '15px',
            borderRadius: '10px',
            border: '2px solid #718096',
            marginTop: '10px'
          }}>
            {localNotifications.map((notif, index) => (
              <div key={notif.id || index} style={{
                borderBottom: '1px solid #e2e8f0',
                padding: '10px 0',
                fontSize: '0.85rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <strong>{notif.type?.includes('citas') ? 'CITAS' : 'PQRSF'}</strong> -
                    {notif.timestampDisplay || 'Sin hora'}
                  </span>
                  <span style={{
                    color: notif.data?.test ? '#ed8936' : '#38a169',
                    fontSize: '0.75rem'
                  }}>
                    {notif.data?.test ? '🛠️ TEST' : '👤 REAL'}
                  </span>
                </div>
                {notif.data?.room && (
                  <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: '5px' }}>
                    Sala: {notif.data.room} | Fuente: {notif.source || 'localStorage'}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '10px' }}>
            <button onClick={clearLocalStorageNotifications} style={btnStyle('#718096')}>🗑️ Limpiar localStorage</button>
          </div>
        </div>
      )}

      {/* Información del sistema */}
      <div style={{
        background: '#ebf8ff',
        padding: '20px',
        borderRadius: '10px',
        marginTop: '25px',
        border: '2px solid #4299e1'
      }}>
        <h4>🔧 Información del sistema</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
          <div>
            <h5>API MySQL (notificaciones)</h5>
            <ul style={{ margin: '10px 0', paddingLeft: '20px', fontSize: '0.9rem' }}>
              <li>Notificaciones guardadas en MySQL</li>
              <li>Polling cada 3 segundos para "tiempo real"</li>
              <li>Persistencia en servidor (HostGator)</li>
            </ul>
          </div>
          <div>
            <h5>localStorage (Fallback)</h5>
            <ul style={{ margin: '10px 0', paddingLeft: '20px', fontSize: '0.9rem' }}>
              <li>Solo en el mismo navegador</li>
              <li>No sincroniza entre dispositivos</li>
              <li>Funciona sin internet</li>
            </ul>
          </div>
        </div>

        <div style={{
          marginTop: '15px',
          padding: '15px',
          background: '#fff5f5',
          borderRadius: '8px',
          border: '2px solid #fc8181'
        }}>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#c53030' }}>
            <strong>⚠️ Si la API no responde:</strong><br />
            1. Revisa que <code>https://esemasaccessible.com/api/notifications_get.php</code> devuelva JSON.<br />
            2. Revisa permisos de la carpeta /audio si subes noticias con audio.<br />
            3. Revisa logs en cPanel/phpMyAdmin si hay errores.
          </p>
        </div>
      </div>
    </div>
  );
};

// pequeño helper para estilos de botones
const btnStyle = (bg) => ({
  background: bg,
  color: 'white',
  border: 'none',
  padding: '8px 16px',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '0.9rem'
});

export default FirebaseTest;
