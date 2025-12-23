import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Column from './components/Column';
import MobileView from './components/MobileView';
import InformationDetail from './components/InformationDetail';
import JitsiUniversal from './components/JitsiUniversal';
import NewsAdmin from './components/NewsAdmin';
import Preloader from './components/Preloader';

// Importar el AdminPageWrapper separado
import AdminPageWrapper from './components/AdminPageWrapper';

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
    return <Preloader />;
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
        <Route path="/" element={<MainApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default AppWrapper;