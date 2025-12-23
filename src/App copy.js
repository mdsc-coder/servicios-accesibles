import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Column from './components/Column';
import MobileView from './components/MobileView';
import InformationDetail from './components/InformationDetail';
import JitsiUniversal from './components/JitsiUniversal';
import NewsAdmin from './components/NewsAdmin';

if (typeof window.$ === 'undefined') {
  const script = document.createElement('script');
  script.src = 'https://code.jquery.com/jquery-3.6.4.min.js';
  script.integrity = 'sha256-oP6HI9z1XaZNBrJURtCoUT5SUnxFr8s3BzRl+cbzUq8=';
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

// Componente principal de la aplicación (sin admin)
function MainApp() {
  const [isMobile, setIsMobile] = useState(false);
  const [audioStatus, setAudioStatus] = useState('loading');
  const [currentPlaying, setCurrentPlaying] = useState(null);
  const [welcomePlayed, setWelcomePlayed] = useState(false);
  const [welcomeInterrupted, setWelcomeInterrupted] = useState(false);
  const [currentView, setCurrentView] = useState('main');
  const [showPreloader, setShowPreloader] = useState(true);
  const [appVisible, setAppVisible] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [showPqrsfVideoCall, setShowPqrsfVideoCall] = useState(false);
  
  const welcomeAudioRef = useRef(null);

  useEffect(() => {
    console.log('🔧 MainApp - useEffect inicial');
    const timer = setTimeout(() => {
      setShowPreloader(false);
      setTimeout(() => {
        setAppVisible(true);
      }, 100);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (showPreloader) {
      document.body.classList.add('preloader-active');
    } else {
      document.body.classList.remove('preloader-active');
    }
    
    return () => {
      document.body.classList.remove('preloader-active');
    };
  }, [showPreloader]);

  // ========== TEMPORIZADOR DE INACTIVIDAD GLOBAL ==========
  const handleInactivity = useCallback(() => {
    console.log('🔄 Regresando por inactividad');
    
    stopAllAudios();
    
    if (currentView !== 'main') {
      setCurrentView('main');
      
      if ('speechSynthesis' in window) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = 'Regresando al menú principal por inactividad';
        msg.lang = 'es-ES';
        msg.rate = 0.9;
        window.speechSynthesis.speak(msg);
      }
    }
  }, [currentView]);

  useEffect(() => {
    if (showPreloader || !appVisible || window.location.pathname === '/admin') return;

    let timer;

    const resetInactivityTimer = () => {
      console.log('🔄 Reseteando temporizador de inactividad');
      
      if (timer) {
        clearTimeout(timer);
      }
      
      if (currentView !== 'main') {
        timer = setTimeout(() => {
          console.log('⏰ 60 segundos de inactividad - Regresando a inicio');
          handleInactivity();
        }, 60000);
      }
    };

    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'click', 'scroll'];
    
    activityEvents.forEach(event => {
      window.addEventListener(event, resetInactivityTimer);
    });

    resetInactivityTimer();

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
      
      activityEvents.forEach(event => {
        window.removeEventListener(event, resetInactivityTimer);
      });
    };
  }, [showPreloader, appVisible, currentView, handleInactivity]);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const startVideoCall = () => {
    console.log('🎬 MainApp - startVideoCall llamado');
    
    if (showVideoCall) {
      console.log('⚠️ MainApp - Videollamada ya está activa, ignorando...');
      return;
    }

    if (!navigator.onLine) {
      alert('❌ Sin conexión a internet. Verifica tu conexión.');
      return;
    }
    
    stopAllAudios();
    setShowVideoCall(true);
    console.log('✅ MainApp - showVideoCall establecido a: true');
    
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = 'Iniciando videollamada. Conectando con el agente. Por favor espere.';
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      speechSynthesis.speak(msg);
    }
  };

  const startPqrsfVideoCall = () => {
    console.log('🎬 MainApp - startPqrsfVideoCall llamado');
    
    if (showPqrsfVideoCall) {
      console.log('⚠️ MainApp - Videollamada PQRSF ya está activa, ignorando...');
      return;
    }

    if (!navigator.onLine) {
      alert('❌ Sin conexión a internet. Verifica tu conexión.');
      return;
    }
    
    stopAllAudios();
    setShowPqrsfVideoCall(true);
    console.log('✅ MainApp - showPqrsfVideoCall establecido a: true');
    
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = 'Iniciando videollamada para PQRSF. Conectando con el agente. Por favor espere.';
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      speechSynthesis.speak(msg);
    }
  };

  const closeVideoCall = () => {
    console.log('🎬 MainApp - closeVideoCall llamado');
    setShowVideoCall(false);
    console.log('✅ MainApp - showVideoCall establecido a: false');
    
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = 'Videollamada finalizada. Volviendo al menú principal.';
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      speechSynthesis.speak(msg);
    }
  };

  const closePqrsfVideoCall = () => {
    console.log('🎬 MainApp - closePqrsfVideoCall llamado');
    setShowPqrsfVideoCall(false);
    console.log('✅ MainApp - showPqrsfVideoCall establecido a: false');
    
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = 'Videollamada de PQRSF finalizada. Volviendo al menú principal.';
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      speechSynthesis.speak(msg);
    }
  };

  const openInformationDetail = () => {
    stopAllAudios();
    setCurrentView('informationDetail');
  };

  const goBackToMain = () => {
    stopAllAudios();
    setCurrentView('main');
  };

  const stopWelcomeAudio = useCallback(() => {
    if (welcomeAudioRef.current) {
      welcomeAudioRef.current.pause();
      welcomeAudioRef.current.currentTime = 0;
      setWelcomeInterrupted(true);
    }
  }, []);

  const stopAllAudios = useCallback(() => {
    stopWelcomeAudio();
    setCurrentPlaying(null);
  }, [stopWelcomeAudio]);

  const handleColumnAudioStart = (columnId) => {
    if (currentPlaying === 'welcome') {
      stopWelcomeAudio();
    }
    setCurrentPlaying(columnId);
  };

  useEffect(() => {
    if (showPreloader || !appVisible) return;
    
    const audio = welcomeAudioRef.current;
    if (!audio || welcomePlayed || welcomeInterrupted) return;

    const setupAudio = () => {
      audio.volume = 0.7;
      audio.preload = 'auto';
      
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('✅ Audio de BIENVENIDA reproducido automáticamente');
            setAudioStatus('playing');
            setCurrentPlaying('welcome');
            setWelcomePlayed(true);
            
            audio.onended = () => {
              if (!welcomeInterrupted) {
                setCurrentPlaying(null);
              }
            };
          })
          .catch(error => {
            console.log('❌ Autoplay bloqueado:', error);
            setAudioStatus('blocked');
            
            const handleUserInteraction = () => {
              if (welcomePlayed || welcomeInterrupted) return;
              
              stopAllAudios();
              audio.play()
                .then(() => {
                  setAudioStatus('playing');
                  setCurrentPlaying('welcome');
                  setWelcomePlayed(true);
                  document.removeEventListener('click', handleUserInteraction);
                  document.removeEventListener('touchstart', handleUserInteraction);
                  
                  audio.onended = () => {
                    if (!welcomeInterrupted) {
                      setCurrentPlaying(null);
                    }
                  };
                })
                .catch(e => console.log('Error después de interacción:', e));
            };

            document.addEventListener('click', handleUserInteraction);
            document.addEventListener('touchstart', handleUserInteraction);
          });
      }
    };

    audio.addEventListener('canplaythrough', setupAudio);
    audio.load();

    return () => {
      audio.removeEventListener('canplaythrough', setupAudio);
    };
  }, [welcomePlayed, welcomeInterrupted, showPreloader, appVisible, stopAllAudios]);

  useEffect(() => {
    if (welcomeInterrupted) {
      const timer = setTimeout(() => {
        setWelcomeInterrupted(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [welcomeInterrupted]);

  const columnsData = [
    {
      id: 1,
      title: "PQRSF",
      phoneNumber: "+573001234567",
      audio: "/audio/pqrsf.mp3",
      isSpecial: false,
      onPqrsfCall: startPqrsfVideoCall
    },
    {
      id: 2,
      title: "CITAS",
      phoneNumber: "+573001234568",
      audio: "/audio/citas.mp3",
      isSpecial: false,
      onStartVideoCall: startVideoCall
    },
    {
      id: 3,
      title: "INFORMACIÓN",
      phoneNumber: "+573001234569",
      audio: "/audio/informacion.mp3",
      isSpecial: false,
      onInformationClick: openInformationDetail
    }
  ];

  if (showPreloader) {
    return (
      <div className="preloader-splash">
        <div className="splash-container">
          <div className="splash-logo">
            <div className="logo-image-container">
              <img 
                src="images/Logo.jpg" 
                alt="Logo de Servicios Accesibles" 
                className="logo-image"
                onError={(e) => {
                  console.log("Error cargando el logo, usando fallback");
                  e.target.style.display = 'none';
                  const fallback = document.createElement('div');
                  fallback.className = 'logo-icon';
                  fallback.textContent = '👁️';
                  e.target.parentNode.appendChild(fallback);
                }}
              />
            </div>
            <h1 className="logo-text">SERVICIOS ACCESIBLES</h1>
          </div>
          
          <div className="splash-image">
            <div className="accessibility-icon">
              <span className="icon-1">👁️</span>
              <span className="icon-2">👂</span>
              <span className="icon-3">🖐️</span>
              <span className="icon-4">🗣️</span>
            </div>
          </div>
          
          <div className="splash-message">
            <h2>Bienvenido a Servicios Accesibles</h2>
            <p>Una plataforma diseñada para personas con discapacidad visual</p>
            <p className="highlight">Totalmente navegable por audio y voz</p>
          </div>
          
          <div className="splash-loader">
            <div className="loader-bar">
              <div className="loader-progress"></div>
            </div>
            <p className="loading-text">Cargando experiencia accesible... (5 segundos)</p>
          </div>
          
          <div className="splash-features">
            <div className="feature">
              <span>🔊</span>
              <p>Navegación por audio</p>
            </div>
            <div className="feature">
              <span>📱</span>
              <p>Interfaz táctil</p>
            </div>
            <div className="feature">
              <span>👥</span>
              <p>Acceso inclusivo</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'informationDetail') {
    return (
      <InformationDetail 
        onBack={goBackToMain}
        isMobile={isMobile}
        stopAllAudios={stopAllAudios}
        onAudioStart={handleColumnAudioStart}
        currentPlaying={currentPlaying}
      />
    );
  }

  return (
    <div className={`App ${appVisible ? 'app-visible' : 'app-hidden'}`}>
      <audio 
        ref={welcomeAudioRef} 
        preload="auto"
        style={{ display: 'none' }}
      >
        <source src="/audio/bienvenida.mp3" type="audio/mpeg" />
        Tu navegador no soporta el elemento de audio.
      </audio>

      <header className="app-header">
        <h1>Servicios Accesibles</h1>
        
        <div className="sr-only" aria-live="polite">
          {audioStatus === 'loading' && 'Cargando audio de bienvenida...'}
          {audioStatus === 'playing' && currentPlaying === 'welcome' && 'Audio de bienvenida reproducido.'}
          {audioStatus === 'blocked' && 'Por favor, toque la pantalla para activar el audio.'}
        </div>

        {audioStatus === 'blocked' && !welcomePlayed && !welcomeInterrupted && (
          <div className="audio-permission-message" role="alert">
            <p>🔊 Para una experiencia completa, por favor permita la reproducción de audio.</p>
            <p>Toque cualquier parte de la pantalla para continuar.</p>
          </div>
        )}

        {currentPlaying && (
          <div className="current-audio-indicator">
            🔊 Reproduciendo: {currentPlaying === 'welcome' ? 'Bienvenida' : `Columna ${currentPlaying}`}
            {welcomeInterrupted && currentPlaying !== 'welcome' && ' (Bienvenida interrumpida)'}
          </div>
        )}
      </header>
      
      <main className="main-content">
        {isMobile ? (
          <MobileView 
            columns={columnsData}
            onAudioStart={handleColumnAudioStart}
            currentPlaying={currentPlaying}
            stopWelcomeAudio={stopWelcomeAudio}
            onStartVideoCall={startVideoCall}
            onPqrsfCall={startPqrsfVideoCall}
            onInformationClick={openInformationDetail}
          />
        ) : (
          <div className="desktop-view">
            <div className="columns-container">
              {columnsData.map(column => (
                <Column
                  key={column.id}
                  title={column.title}
                  phoneNumber={column.phoneNumber}
                  audio={column.audio}
                  isMobile={false}
                  columnId={column.id}
                  onAudioStart={handleColumnAudioStart}
                  currentPlaying={currentPlaying}
                  stopWelcomeAudio={stopWelcomeAudio}
                  isSpecial={column.isSpecial}
                  onPqrsfCall={column.onPqrsfCall}
                  onStartVideoCall={column.onStartVideoCall}
                  onInformationClick={column.onInformationClick}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Enlace admin flotante */}
      {!isMobile && (
        <div className="admin-link-floating">
          <a href="/admin" target="_blank" rel="noopener noreferrer" aria-label="Acceso para agentes">
            🔗 Acceso Agentes
          </a>
        </div>
      )}

      {/* Modal de Videollamada CITAS */}
      {showVideoCall && (
        <JitsiUniversal 
          key="citas-video-call"
          onClose={closeVideoCall} 
          isHost={false}
          callType="citas"
        />
      )}

      {/* Modal de Videollamada PQRSF */}
      {showPqrsfVideoCall && (
        <JitsiUniversal 
          key="pqrsf-video-call"
          onClose={closePqrsfVideoCall} 
          isHost={false}
          callType="pqrsf"
        />
      )}
    </div>
  );
}

// Componente que maneja las rutas
function AppWrapper() {
  return (
    <Router>
      <Routes>
        <Route path="/admin" element={<AdminPageWrapper />} />
        <Route path="*" element={<MainApp />} />
      </Routes>
    </Router>
  );
}

// Componente funcional para admin
function AdminPageWrapper() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [citasNotification, setCitasNotification] = useState(null);
  const [pqrsfNotification, setPqrsfNotification] = useState(null);
  const [lastCheck, setLastCheck] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentCallType, setCurrentCallType] = useState('citas');
  const [stats, setStats] = useState({
    totalCitas: 0,
    totalPqrsf: 0,
    totalLlamadas: 0,
    tiempoPromedio: 0,
    llamadasHoy: 0,
    usuariosEsperando: 0
  });

  useEffect(() => {
    console.log('🔧 AdminPageWrapper - useEffect inicial');
    const loggedIn = localStorage.getItem('adminLoggedIn');
    if (loggedIn === 'true') {
      setIsLoggedIn(true);
    }

    // Cargar estadísticas
    loadStats();
  }, []);

  // Cargar estadísticas desde localStorage
  const loadStats = () => {
    try {
      const savedStats = localStorage.getItem('admin_stats');
      if (savedStats) {
        const parsedStats = JSON.parse(savedStats);
        
        // Calcular estadísticas en tiempo real
        const today = new Date().toDateString();
        const llamadasHoy = parsedStats.llamadasPorDia?.[today] || 0;
        const citasCount = parsedStats.citasAtendidas || 0;
        const pqrsfCount = parsedStats.pqrsfAtendidas || 0;
        const totalLlamadas = citasCount + pqrsfCount;
        
        // Calcular tiempo promedio basado en historial
        const tiempoTotal = parsedStats.tiempoTotal || 0;
        const llamadasTotales = parsedStats.llamadasTotales || 1;
        const tiempoPromedio = llamadasTotales > 0 ? Math.round(tiempoTotal / llamadasTotales) : 0;
        
        // Contar notificaciones activas
        const citasNotif = localStorage.getItem('call_notification_citas');
        const pqrsfNotif = localStorage.getItem('call_notification_pqrsf');
        const usuariosEsperando = (citasNotif ? 1 : 0) + (pqrsfNotif ? 1 : 0);
        
        setStats({
          totalCitas: citasCount,
          totalPqrsf: pqrsfCount,
          totalLlamadas: totalLlamadas,
          tiempoPromedio: tiempoPromedio,
          llamadasHoy: llamadasHoy,
          usuariosEsperando: usuariosEsperando
        });
      }
    } catch (error) {
      console.log('Error cargando estadísticas:', error);
    }
  };

  // Guardar estadísticas
  const saveStats = (type, duration = 0) => {
    try {
      const today = new Date().toDateString();
      const savedStats = localStorage.getItem('admin_stats');
      let stats = savedStats ? JSON.parse(savedStats) : {
        citasAtendidas: 0,
        pqrsfAtendidas: 0,
        llamadasTotales: 0,
        tiempoTotal: 0,
        llamadasPorDia: {},
        ultimaActualizacion: new Date().toISOString()
      };

      // Actualizar contadores
      if (type === 'citas') {
        stats.citasAtendidas = (stats.citasAtendidas || 0) + 1;
      } else if (type === 'pqrsf') {
        stats.pqrsfAtendidas = (stats.pqrsfAtendidas || 0) + 1;
      }

      stats.llamadasTotales = (stats.llamadasTotales || 0) + 1;
      stats.tiempoTotal = (stats.tiempoTotal || 0) + duration;
      
      // Contar por día
      stats.llamadasPorDia = stats.llamadasPorDia || {};
      stats.llamadasPorDia[today] = (stats.llamadasPorDia[today] || 0) + 1;
      
      stats.ultimaActualizacion = new Date().toISOString();
      
      localStorage.setItem('admin_stats', JSON.stringify(stats));
      loadStats(); // Recargar estadísticas
    } catch (error) {
      console.log('Error guardando estadísticas:', error);
    }
  };

  useEffect(() => {
    if (!isLoggedIn) return;
    
    const checkNotification = () => {
      try {
        const storedCitas = localStorage.getItem('call_notification_citas');
        const storedPqrsf = localStorage.getItem('call_notification_pqrsf');
        
        if (storedCitas) {
          const parsed = JSON.parse(storedCitas);
          setCitasNotification(parsed);
        } else {
          setCitasNotification(null);
        }
        
        if (storedPqrsf) {
          const parsed = JSON.parse(storedPqrsf);
          setPqrsfNotification(parsed);
        } else {
          setPqrsfNotification(null);
        }
        
        setLastCheck(new Date().toLocaleTimeString());
        
        if ((storedCitas && storedCitas !== JSON.stringify(citasNotification)) || 
            (storedPqrsf && storedPqrsf !== JSON.stringify(pqrsfNotification))) {
          if ('speechSynthesis' in window) {
            const msg = new SpeechSynthesisUtterance();
            msg.text = storedCitas && storedPqrsf ? 
              'Notificación: Hay usuarios esperando en CITAS y PQRSF.' :
              storedCitas ? 'Notificación: Hay un usuario esperando en CITAS.' :
              'Notificación: Hay un usuario esperando en PQRSF.';
            msg.lang = 'es-ES';
            msg.rate = 0.9;
            window.speechSynthesis.speak(msg);
          }
        }
      } catch (error) {
        console.log('Error al verificar notificación:', error);
      }
    };

    const interval = setInterval(checkNotification, 3000);
    
    const handleStorageChange = (e) => {
      if (e.key.includes('call_notification_')) {
        checkNotification();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    checkNotification();
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isLoggedIn, citasNotification, pqrsfNotification]);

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
  };

  const startVideoCall = () => {
    console.log('🎬 AdminPageWrapper - startVideoCall llamado');
    
    // Registrar la llamada en estadísticas
    const startTime = Date.now();
    saveStats(currentCallType, 0);
    
    setShowVideoCall(true);
  };

  const closeVideoCall = () => {
    console.log('🎬 AdminPageWrapper - closeVideoCall llamado');
    
    // Calcular duración y actualizar estadísticas
    const endTime = Date.now();
    // La duración se calcularía aquí normalmente
    // Para simular, usaremos un tiempo aleatorio entre 5-20 minutos
    const duration = Math.floor(Math.random() * 15 + 5); // 5-20 minutos
    
    // Actualizar estadísticas con duración real
    setTimeout(() => {
      saveStats(currentCallType, duration);
    }, 100);
    
    setShowVideoCall(false);
  };

  const clearNotification = (type) => {
    if (type === 'citas') {
      localStorage.removeItem('call_notification_citas');
      setCitasNotification(null);
    } else {
      localStorage.removeItem('call_notification_pqrsf');
      setPqrsfNotification(null);
    }
    loadStats(); // Actualizar estadísticas
  };

  // Resetear estadísticas diarias
  const resetDailyStats = () => {
    try {
      const savedStats = localStorage.getItem('admin_stats');
      if (savedStats) {
        const stats = JSON.parse(savedStats);
        const today = new Date().toDateString();
        stats.llamadasPorDia = { [today]: 0 };
        stats.ultimaActualizacion = new Date().toISOString();
        localStorage.setItem('admin_stats', JSON.stringify(stats));
        loadStats();
        alert('✅ Estadísticas diarias reseteadas');
      }
    } catch (error) {
      console.log('Error reseteando estadísticas:', error);
    }
  };

  if (showVideoCall) {
    return <JitsiUniversal onClose={closeVideoCall} isHost={true} callType={currentCallType} />;
  }

  if (isLoggedIn) {
    return (
      <div style={adminStyles.container}>
        <header style={adminStyles.header}>
          <h1 style={adminStyles.headerTitle}>👨‍💼 Panel del Asesor</h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={() => setActiveTab('dashboard')}
                style={{
                  ...adminStyles.tabButton,
                  background: activeTab === 'dashboard' ? '#4299e1' : '#e2e8f0',
                  color: activeTab === 'dashboard' ? 'white' : '#4a5568'
                }}
              >
                📊 Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('news')}
                style={{
                  ...adminStyles.tabButton,
                  background: activeTab === 'news' ? '#4299e1' : '#e2e8f0',
                  color: activeTab === 'news' ? 'white' : '#4a5568'
                }}
              >
                📰 Noticias
              </button>
            </div>
            <button onClick={handleLogout} style={adminStyles.logoutBtn}>
              🚪 Cerrar Sesión
            </button>
          </div>
        </header>
        
        <main style={adminStyles.main}>
          {activeTab === 'dashboard' ? (
            <>
              {/* Notificación CITAS */}
              {citasNotification && (
                <div style={{
                  background: 'linear-gradient(135deg, #3182ce 0%, #2c5282 100%)',
                  color: 'white',
                  padding: '15px',
                  borderRadius: '10px',
                  marginBottom: '15px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  animation: 'pulse 2s infinite'
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', color: 'white' }}>🔔 USUARIO ESPERANDO - CITAS</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                      Un usuario está esperando para agendar citas.
                    </p>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', opacity: 0.8 }}>
                      Hora: {citasNotification.time} | Sala: {citasNotification.room}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={() => {
                        setCurrentCallType('citas');
                        startVideoCall();
                      }}
                      style={{
                        background: '#38a169',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      📞 Atender CITAS
                    </button>
                    <button 
                      onClick={() => clearNotification('citas')}
                      style={{
                        background: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
              
              {/* Notificación PQRSF */}
              {pqrsfNotification && (
                <div style={{
                  background: 'linear-gradient(135deg, #4C51BF 0%, #434190 100%)',
                  color: 'white',
                  padding: '15px',
                  borderRadius: '10px',
                  marginBottom: '15px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  animation: 'pulse 2s infinite'
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', color: 'white' }}>🔔 USUARIO ESPERANDO - PQRSF</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                      Un usuario está esperando para PQRSF (peticiones, quejas, reclamos, sugerencias, felicitaciones).
                    </p>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', opacity: 0.8 }}>
                      Hora: {pqrsfNotification.time} | Sala: {pqrsfNotification.room}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={() => {
                        setCurrentCallType('pqrsf');
                        startVideoCall();
                      }}
                      style={{
                        background: '#38a169',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      📞 Atender PQRSF
                    </button>
                    <button 
                      onClick={() => clearNotification('pqrsf')}
                      style={{
                        background: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
              
              <div style={adminStyles.cardsContainer}>
                <div style={adminStyles.cardPrimary}>
                  <h3>🎬 Iniciar Atención</h3>
                  <p>Atiende videollamadas de usuarios</p>
                  <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                    <button onClick={() => { setCurrentCallType('citas'); startVideoCall(); }} style={styles.actionButton}>
                      📞 Iniciar Videollamada CITAS
                    </button>
                    <button onClick={() => { setCurrentCallType('pqrsf'); startVideoCall(); }} style={{...styles.actionButton, background: '#4C51BF'}}>
                      📞 Iniciar Videollamada PQRSF
                    </button>
                  </div>
                  
                  {lastCheck && (
                    <p style={{ marginTop: '10px', fontSize: '0.8rem', color: '#718096' }}>
                      Última verificación: {lastCheck}
                    </p>
                  )}
                </div>
                
                <div style={adminStyles.cardSecondary}>
                  <h3>📊 Estadísticas en Tiempo Real</h3>
                  <p>Llamadas atendidas hoy: <strong>{stats.llamadasHoy}</strong></p>
                  <p>Total de llamadas: <strong>{stats.totalLlamadas}</strong></p>
                  <p>CITAS atendidas: <strong>{stats.totalCitas}</strong></p>
                  <p>PQRSF atendidas: <strong>{stats.totalPqrsf}</strong></p>
                  <p>Tiempo promedio: <strong>{stats.tiempoPromedio} min</strong></p>
                  <p>Usuarios en espera: <strong>{stats.usuariosEsperando}</strong></p>
                  <button 
                    onClick={resetDailyStats}
                    style={{
                      marginTop: '10px',
                      background: '#e2e8f0',
                      color: '#4a5568',
                      border: 'none',
                      padding: '5px 10px',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    🔄 Resetear estadísticas diarias
                  </button>
                </div>
              </div>
              
              <div style={adminStyles.infoBox}>
                <h3>ℹ️ Información Importante</h3>
                <p><strong>Sala de CITAS:</strong> servicios-accesibles</p>
                <p><strong>Sala de PQRSF:</strong> servicios-accesibles-pqrsf</p>
                <p><strong>Notificaciones:</strong> Recibirás alerta cuando un usuario entre a cualquier sala</p>
                <p><strong>Tiempo:</strong> Llamadas ilimitadas ⏱️</p>
                <p><strong>Estadísticas:</strong> Se actualizan automáticamente después de cada llamada</p>
              </div>
            </>
          ) : (
            <NewsAdmin />
          )}
        </main>
        
        <footer style={adminStyles.footer}>
          <p>© 2024 Servicios Accesibles - Panel del Asesor</p>
          {(citasNotification || pqrsfNotification) && (
            <p style={{ fontSize: '0.8rem', color: '#3182ce', marginTop: '5px' }}>
              🔔 {citasNotification ? 'CITAS esperando' : ''} {citasNotification && pqrsfNotification ? 'y ' : ''} {pqrsfNotification ? 'PQRSF esperando' : ''}
            </p>
          )}
        </footer>
      </div>
    );
  }

  return (
    <div style={adminStyles.loginContainer}>
      <div style={adminStyles.loginBox}>
        <h1 style={adminStyles.loginTitle}>🔐 Acceso Agente</h1>
        <p style={adminStyles.loginSubtitle}>Panel de administración para agentes</p>
        
        <form onSubmit={handleLogin} style={adminStyles.loginForm}>
          <div style={adminStyles.formGroup}>
            <label style={adminStyles.label}>Usuario</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingrese su usuario"
              required
              style={adminStyles.input}
            />
          </div>
          
          <div style={adminStyles.formGroup}>
            <label style={adminStyles.label}>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingrese su contraseña"
              required
              style={adminStyles.input}
            />
          </div>
          
          {error && <div style={adminStyles.error}>{error}</div>}
          
          <button type="submit" style={adminStyles.loginBtn}>
            🔑 Iniciar Sesión
          </button>
        </form>
        
        <div style={adminStyles.demoInfo}>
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

const adminStyles = {
  loginContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a365d 0%, #2d3748 100%)',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  loginBox: {
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '15px',
    padding: '40px',
    width: '100%',
    maxWidth: '450px',
    boxShadow: '0 15px 50px rgba(0,0,0,0.3)',
    border: '3px solid rgba(255, 255, 255, 0.2)'
  },
  loginTitle: {
    textAlign: 'center',
    color: '#2d3748',
    marginBottom: '10px',
    fontSize: '1.8rem'
  },
  loginSubtitle: {
    textAlign: 'center',
    color: '#718096',
    marginBottom: '30px'
  },
  loginForm: {
    marginBottom: '30px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#4a5568'
  },
  input: {
    width: '100%',
    padding: '12px 15px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '16px',
    transition: 'all 0.3s ease'
  },
  error: {
    background: '#fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '2px solid #fc8181'
  },
  loginBtn: {
    width: '100%',
    padding: '15px',
    background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  demoInfo: {
    background: '#f7fafc',
    borderRadius: '8px',
    padding: '15px',
    fontSize: '14px',
    color: '#718096',
    border: '2px dashed #cbd5e0'
  },
  container: {
    minHeight: '100vh',
    background: '#f7fafc'
  },
  header: {
    background: 'white',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    borderBottom: '3px solid #4299e1'
  },
  headerTitle: {
    color: '#2d3748',
    fontSize: '1.5rem',
    margin: 0
  },
  logoutBtn: {
    background: '#e53e3e',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.3s ease'
  },
  main: {
    padding: '2rem',
    maxWidth: '800px',
    margin: '0 auto'
  },
  cardsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem'
  },
  cardPrimary: {
    background: 'white',
    borderRadius: '15px',
    padding: '2rem',
    boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
    marginBottom: '2rem',
    textAlign: 'center',
    borderTop: '5px solid #4299e1'
  },
  cardSecondary: {
    background: 'white',
    borderRadius: '15px',
    padding: '2rem',
    boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
    textAlign: 'center',
    borderTop: '5px solid #38a169'
  },
  infoBox: {
    background: 'white',
    borderRadius: '15px',
    padding: '1.5rem',
    boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
    borderTop: '5px solid #38a169'
  },
  footer: {
    textAlign: 'center',
    padding: '2rem',
    color: '#718096',
    fontSize: '0.9rem',
    background: 'white',
    marginTop: '2rem',
    borderTop: '1px solid #e2e8f0'
  },
  tabButton: {
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease'
  }
};

const styles = {
  actionButton: {
    width: '100%',
    padding: '0.8rem',
    background: '#4299e1',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    marginTop: '1rem'
  }
};

export default AppWrapper;