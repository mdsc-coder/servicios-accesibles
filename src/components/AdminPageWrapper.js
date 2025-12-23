import React, { useState, useEffect, useRef } from 'react';
import NewsAdmin from './NewsAdmin';
import JitsiUniversal from './JitsiUniversal';
import FirebaseTest from './FirebaseTest';
import notificationService from '../utils/NotificationService';
import callControlAPI from '../utils/CallControlAPI';
import './AdminPageWrapper.css';

const AdminPageWrapper = () => {
  console.log('👨‍💼 AdminPageWrapper - Cargando panel de administración');
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [citasNotification, setCitasNotification] = useState(null);
  const [pqrsfNotification, setPqrsfNotification] = useState(null);
  
  const [notificationHistory, setNotificationHistory] = useState([]);
  const [firebaseStatus, setFirebaseStatus] = useState('🔌 Conectando...');
  const [firebaseConnected, setFirebaseConnected] = useState(false);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentCallType, setCurrentCallType] = useState('citas');
  
  const [isCallInProgress, setIsCallInProgress] = useState(false);
  const [activeCallInfo, setActiveCallInfo] = useState(null);
  
  const [stats, setStats] = useState({
    totalCitas: 0,
    totalPqrsf: 0,
    totalLlamadas: 0,
    tiempoPromedio: 0,
    llamadasHoy: 0,
    usuariosEsperando: 0
  });

  const unsubscribeRef = useRef(null);

  // ========== INICIALIZACIÓN ==========
  useEffect(() => {
    console.log('🔧 AdminPageWrapper inicializando');
    
    // Verificar login
    if (localStorage.getItem('adminLoggedIn') === 'true') {
      setIsLoggedIn(true);
    }
    
    // Cargar estadísticas
    loadStats();
    
    return () => {
      // Limpiar listeners al desmontar
      if (unsubscribeRef.current && typeof unsubscribeRef.current === 'function') {
        unsubscribeRef.current();
      }
    };
  }, []);

  // Efecto para inicializar notificaciones cuando se loguea
  useEffect(() => {
    if (isLoggedIn) {
      initializeRealTimeNotifications();
      testFirebaseConnection();
    }
  }, [isLoggedIn]);

  const testFirebaseConnection = async () => {
    try {
      const connected = await notificationService.testConnection();
      setFirebaseConnected(connected);
      setFirebaseStatus(connected ? '✅ Conectado a Mysql' : '⚠️ Usando localStorage');
    } catch (error) {
      setFirebaseConnected(false);
      setFirebaseStatus('❌ Error de conexión');
    }
  };

  // ========== NOTIFICACIONES EN TIEMPO REAL ==========
  const initializeRealTimeNotifications = () => {
    console.log('📡 Inicializando notificaciones en tiempo real');
    
    try {
      // Limpiar listener anterior si existe
      if (unsubscribeRef.current && typeof unsubscribeRef.current === 'function') {
        unsubscribeRef.current();
      }
      
      // Escuchar notificaciones de Firebase
      unsubscribeRef.current = notificationService.listenForNotifications((notifications) => {
        console.log('📢 Notificaciones recibidas:', notifications.length);
        
        // Filtrar notificaciones activas
        const citasNotif = notifications.find(n => 
            n.type === 'call_citas' && n.status === 'pending'
        );
        
        const pqrsfNotif = notifications.find(n => 
          n.type === 'call_pqrsf' && n.status === 'pending'
        );
        
        // Actualizar estado
        if (citasNotif) {
          setCitasNotification({
            ...(citasNotif.user_data || {}),
            id: citasNotif.id,
            time: new Date(citasNotif.created_at).toLocaleTimeString()
        });
        } else {
          setCitasNotification(null);
        }
        
        if (pqrsfNotif) {
  setPqrsfNotification({
    ...(pqrsfNotif.user_data || {}),
    id: pqrsfNotif.id,
    time: new Date(pqrsfNotif.created_at).toLocaleTimeString()
  });
        } else {
          setPqrsfNotification(null);
        }
        
        // Actualizar historial
        setNotificationHistory(notifications.slice(0, 20));
        
        // Actualizar estadísticas
        updateStats(notifications);
        
        setFirebaseStatus(`✅ ${notifications.length} notificaciones activas`);
      }, ); // Solo notificaciones pendientes
      
    } catch (error) {
      console.error('❌ Error inicializando notificaciones:', error);
      setFirebaseStatus('❌ Error de conexión a Firebase');
    }
  };

  const updateStats = (notifications) => {
    const citasCount = notifications.filter(n => n.type === 'call_citas').length;
    const pqrsfCount = notifications.filter(n => n.type === 'call_pqrsf').length;
    
    setStats(prev => ({
      ...prev,
      totalCitas: citasCount,
      totalPqrsf: pqrsfCount,
      totalLlamadas: citasCount + pqrsfCount,
      usuariosEsperando: citasCount + pqrsfCount
    }));
  };

  const loadStats = () => {
    try {
      const savedStats = localStorage.getItem('admin_stats');
      if (savedStats) {
        setStats(JSON.parse(savedStats));
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const saveStats = (type) => {
    try {
      const newStats = {
        ...stats,
        [type === 'citas' ? 'totalCitas' : 'totalPqrsf']: stats[type === 'citas' ? 'totalCitas' : 'totalPqrsf'] + 1,
        totalLlamadas: stats.totalLlamadas + 1,
        llamadasHoy: stats.llamadasHoy + 1
      };
      
      setStats(newStats);
      localStorage.setItem('admin_stats', JSON.stringify(newStats));
    } catch (error) {
      console.error('Error guardando estadísticas:', error);
    }
  };

  // ========== MANEJO DE NOTIFICACIONES ==========
const handleAttendCall = async (type, notificationId) => {
  console.log(`📞 Atendiendo llamada de ${type}, ID: ${notificationId}`);
  
  try {
    // Marcar como atendida (si viene id)
    if (notificationId) {
      await notificationService.markAsAttended(notificationId);
    }

    // Limpiar notificación local
    if (type === 'citas') {
      setCitasNotification(null);
    } else {
      setPqrsfNotification(null);
    }

    // Setear tipo y abrir la llamada en un solo paso
    startVideoCall(type);

  } catch (error) {
    console.error('Error atendiendo llamada:', error);
    alert('Error al atender la llamada');
  }
};

  const startVideoCall = (type) => {
  if (isCallInProgress) return;

  // Aseguramos que currentCallType esté actualizado inmediatamente
  setCurrentCallType(type);

  setIsCallInProgress(true);
  setActiveCallInfo({
    callType: type,
    startTime: Date.now()
  });

  setShowVideoCall(true);

  // Guardar estadísticas con el tipo correcto
  saveStats(type);
};


  const closeVideoCall = async () => {
    setShowVideoCall(false);
    setIsCallInProgress(false);
    setActiveCallInfo(null);
    
    // Marcar llamada como terminada
    try {
      await callControlAPI.endCall(currentCallType, 'asesor');
      console.log(`✅ Llamada ${currentCallType} marcada como terminada`);
    } catch (error) {
      console.error('Error terminando llamada:', error);
    }
  };

  // ========== AUTENTICACIÓN ==========
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    const validCredentials = [
      { user: 'admin', pass: 'admin123' },
      { user: 'agente', pass: 'accesible2024' },
      { user: 'asesor', pass: 'asesor123' },
      { user: 'test', pass: 'test123' }
    ];
    
    const isValid = validCredentials.some(
      cred => username === cred.user && password === cred.pass
    );
    
    if (isValid) {
      setIsLoggedIn(true);
      localStorage.setItem('adminLoggedIn', 'true');
    } else {
      setError('Usuario o contraseña incorrectos');
    }
  };

  const handleLogout = () => {
    console.log('🚪 AdminPageWrapper - Cerrando sesión');
    setIsLoggedIn(false);
    localStorage.removeItem('adminLoggedIn');
    
    // Limpiar listener
    if (unsubscribeRef.current && typeof unsubscribeRef.current === 'function') {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
  };

  // ========== RENDERIZADO ==========
  
  if (showVideoCall) {
    return (
      <JitsiUniversal
        onClose={closeVideoCall}
        isHost={true}
        callType={currentCallType}
      />
    );
  }
  
  if (!isLoggedIn) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-box">
          <h1 className="admin-login-title">🔐 Acceso Agente</h1>
          <p className="admin-login-subtitle">Panel de administración para agentes</p>
          
          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="admin-form-group">
              <label className="admin-label">Usuario</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingrese su usuario"
                required
                className="admin-input"
              />
            </div>
            
            <div className="admin-form-group">
              <label className="admin-label">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese su contraseña"
                required
                className="admin-input"
              />
            </div>
            
            {error && <div className="admin-error">{error}</div>}
            
            <button type="submit" className="admin-login-btn">
              🔑 Iniciar Sesión
            </button>
          </form>
          
          <div className="admin-demo-info">
            <p><strong>Credenciales de prueba:</strong></p>
            <p>Usuario: <code>admin</code> | Contraseña: <code>admin123</code></p>
            <p>Usuario: <code>agente</code> | Contraseña: <code>accesible2024</code></p>
            <p style={{marginTop: '10px', fontSize: '12px', color: '#718096'}}>
              Cualquier combinación de estas credenciales funciona
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="admin-panel-container">
      <header className="admin-header">
        <h1 className="admin-header-title">👨‍💼 Panel del Asesor</h1>
        <div className="admin-header-actions">
          <div className="admin-tabs">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`admin-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            >
              📊 Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('news')}
              className={`admin-tab-btn ${activeTab === 'news' ? 'active' : ''}`}
            >
              📰 Noticias
            </button>
            <button 
              onClick={() => setActiveTab('test')}
              className={`admin-tab-btn ${activeTab === 'test' ? 'active' : ''}`}
            >
              🧪 Pruebas
            </button>
          </div>
          <button onClick={handleLogout} className="admin-logout-btn">
            🚪 Cerrar Sesión
          </button>
        </div>
      </header>
      
      <main className="admin-main-content">
        <div className="admin-scroll-container">
          <div className="admin-scroll-content">
            {activeTab === 'dashboard' && (
              <>
                {/* Notificación CITAS */}
                {citasNotification && (
                  <div className="admin-notification-card citas">
                    <div className="admin-notification-content">
                      <h3>🔔 USUARIO ESPERANDO - CITAS</h3>
                      <p>Un usuario está esperando para agendar citas.</p>
                      <div className="admin-notification-time">
                        ⏰ Hora: {citasNotification.time} 
                        <span style={{margin: '0 10px'}}>•</span>
                        🆔 ID: {String(citasNotification.id || '').substring(0, 8) || 'N/A'}
                      </div>
                    </div>
                    <div className="admin-notification-actions">
                      <button 
                        onClick={() => handleAttendCall('citas', citasNotification.id)}
                        className="admin-attend-btn"
                      >
                        📞 Atender CITAS
                      </button>
                      <button 
                        onClick={() => setCitasNotification(null)}
                        className="admin-dismiss-btn"
                      >
                        ✕ Descartar
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Notificación PQRSF */}
                {pqrsfNotification && (
                  <div className="admin-notification-card pqrsf">
                    <div className="admin-notification-content">
                      <h3>🔔 USUARIO ESPERANDO - PQRSF</h3>
                      <p>Un usuario está esperando para PQRSF.</p>
                      <div className="admin-notification-time">
                        ⏰ Hora: {pqrsfNotification.time} 
                        <span style={{margin: '0 10px'}}>•</span>
                        🆔 ID: {String(pqrsfNotification.id || '').substring(0, 8) || 'N/A'}
                      </div>
                    </div>
                    <div className="admin-notification-actions">
                      <button 
                        onClick={() => handleAttendCall('pqrsf', pqrsfNotification.id)}
                        className="admin-attend-btn"
                      >
                        📞 Atender PQRSF
                      </button>
                      <button 
                        onClick={() => setPqrsfNotification(null)}
                        className="admin-dismiss-btn"
                      >
                        ✕ Descartar
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="admin-cards-grid">
                  <div className="admin-card primary">
                    <h3>🎬 Iniciar Atención</h3>
                    <p>Atiende videollamadas de usuarios</p>
                    
                    <div style={{ marginTop: '20px' }}>
                      <button onClick={() => startVideoCall('citas')} className="admin-action-btn">
  📞 Iniciar Videollamada CITAS
</button>
<button onClick={() => startVideoCall('pqrsf')} className="admin-action-btn pqrsf" style={{ marginTop: '15px' }}>
  📞 Iniciar Videollamada PQRSF
</button>
                    </div>
                    
                    <div style={{ marginTop: '25px', textAlign: 'left' }}>
                      <div className={`connection-status ${firebaseConnected ? 'connected' : 'disconnected'}`}>
                        {firebaseConnected ? '✅' : '⚠️'} {firebaseStatus}
                      </div>
                      <p style={{ fontSize: '0.95rem', color: '#718096', marginTop: '10px' }}>
                        <strong>Notificaciones activas:</strong> {notificationHistory.length}
                      </p>
                    </div>
                  </div>
                  
                  <div className="admin-card secondary">
                    <h3>📊 Estadísticas</h3>
                    
                    <div className="admin-stats-container">
                      <div className="admin-stat-item">
                        <div className="admin-stat-value">{stats.llamadasHoy}</div>
                        <div className="admin-stat-label">Llamadas hoy</div>
                      </div>
                      <div className="admin-stat-item">
                        <div className="admin-stat-value">{stats.totalLlamadas}</div>
                        <div className="admin-stat-label">Total llamadas</div>
                      </div>
                      <div className="admin-stat-item">
                        <div className="admin-stat-value">{stats.totalCitas}</div>
                        <div className="admin-stat-label">CITAS atendidas</div>
                      </div>
                      <div className="admin-stat-item">
                        <div className="admin-stat-value">{stats.totalPqrsf}</div>
                        <div className="admin-stat-label">PQRSF atendidas</div>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                      <p style={{ fontSize: '1.1rem', color: '#4a5568' }}>
                        <strong>👥 Usuarios en espera:</strong> {stats.usuariosEsperando}
                      </p>
                      
                      <button 
                        onClick={() => {
                          localStorage.removeItem('admin_stats');
                          setStats({
                            totalCitas: 0,
                            totalPqrsf: 0,
                            totalLlamadas: 0,
                            tiempoPromedio: 0,
                            llamadasHoy: 0,
                            usuariosEsperando: 0
                          });
                          alert('✅ Estadísticas reseteadas');
                        }}
                        className="admin-reset-btn"
                      >
                        🔄 Resetear estadísticas
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="admin-info-box">
                  <h3>ℹ️ Información Importante</h3>
                  <p><strong>📞 Sala de CITAS:</strong> servicios-accesibles</p>
                  <p><strong>📞 Sala de PQRSF:</strong> servicios-accesibles-pqrsf</p>
                  <p><strong>🔗 URLs de videollamada:</strong></p>
                  <p style={{ fontSize: '0.9rem', background: '#f7fafc', padding: '10px', borderRadius: '8px' }}>
                    • CITAS: <code>https://callvideoese.daily.co/servicios-accesibles</code><br/>
                    • PQRSF: <code>https://callvideoese.daily.co/servicios-accesibles-pqrsf</code>
                  </p>
                  <p><strong>👥 Usuarios esperando:</strong> {stats.usuariosEsperando}</p>
                  <p><strong>🔄 Estado del sistema:</strong> {firebaseStatus}</p>
                </div>
              </>
            )}
            
            {activeTab === 'news' && <NewsAdmin />}
            {activeTab === 'test' && <FirebaseTest />}
          </div>
        </div>
      </main>
      
      <footer className="admin-footer">
        <p>© 2024 Servicios Accesibles - Panel del Asesor</p>
        {(citasNotification || pqrsfNotification) && (
          <p style={{ fontSize: '0.9rem', color: '#3182ce', marginTop: '10px', fontWeight: '500' }}>
            🔔 {citasNotification ? 'CITAS esperando' : ''} 
            {citasNotification && pqrsfNotification ? ' y ' : ''} 
            {pqrsfNotification ? 'PQRSF esperando' : ''}
          </p>
        )}
        <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginTop: '5px' }}>
          Sistema de videollamadas accesibles para personas con discapacidad visual
        </p>
      </footer>
    </div>
  );
};

export default AdminPageWrapper;