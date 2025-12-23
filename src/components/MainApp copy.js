// src/MainApp.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Column from './Column';
import MobileView from './MobileView';
import InformationDetail from './InformationDetail';
import JitsiUniversal from './JitsiUniversal';
import Preloader from './Preloader';
import { PHPService } from './services/PHPService';
import NotificationService from './services/NotificationService';
import NewsList from './components/NewsList';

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
  const [callClosing, setCallClosing] = useState(false);

  // noticias centralizadas
  const [newsList, setNewsList] = useState([]);

  const welcomeAudioRef = useRef(null);

  useEffect(() => {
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
      if (timer) {
        clearTimeout(timer);
      }
      if (currentView !== 'main') {
        timer = setTimeout(() => {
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
      if (timer) clearTimeout(timer);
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

  // -------------- Polling noticias --------------
  useEffect(() => {
    let mounted = true;
    const loadNews = async () => {
      try {
        const data = await PHPService.getNews(5);
        if (mounted && Array.isArray(data)) setNewsList(data);
      } catch (err) {
        console.error("MainApp - loadNews error:", err);
      }
    };
    loadNews();
    const iv = setInterval(loadNews, 10000);
    return () => { mounted = false; clearInterval(iv); };
  }, []);

  // -------------- Listeners de notificaciones (opcional) --------------
  useEffect(() => {
    const unsubscribe = NotificationService.listen((n) => {
      console.log('MainApp - notificación entrante:', n);
      // Por ejemplo, reproducir un tono corto o mostrar UI. No hacemos autoplay agresivo.
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const startVideoCall = async () => {
    stopAllAudios();

    const roomName = `citas_${Date.now()}`;
    try {
      await NotificationService.notifyCall('citas', roomName, { source: 'web', by: 'user' });
      console.log('Notificación CITAS enviada.');
    } catch (err) {
      console.error('Error enviando notificación CITAS:', err);
    }

    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance('Será redirigido automáticamente a la videollamada de citas');
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }

    setTimeout(() => setShowVideoCall(true), 500);
  };

  const startPqrsfVideoCall = async () => {
    stopAllAudios();

    const roomName = `pqrsf_${Date.now()}`;
    try {
      await NotificationService.notifyCall('pqrsf', roomName, { source: 'web', by: 'user' });
      console.log('Notificación PQRSF enviada.');
    } catch (err) {
      console.error('Error enviando notificación PQRSF:', err);
    }

    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance('Será redirigido automáticamente a la videollamada de PQRSF');
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }

    setTimeout(() => setShowPqrsfVideoCall(true), 500);
  };

  const closeVideoCall = () => {
    if (callClosing) return;
    setCallClosing(true);
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance('Videollamada finalizada. Volviendo al menú principal.');
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }
    setTimeout(() => {
      setShowVideoCall(false);
      setCallClosing(false);
    }, 500);
  };

  const closePqrsfVideoCall = () => {
    if (callClosing) return;
    setCallClosing(true);
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance('Videollamada de PQRSF finalizada. Volviendo al menú principal.');
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }
    setTimeout(() => {
      setShowPqrsfVideoCall(false);
      setCallClosing(false);
    }, 500);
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
      try {
        welcomeAudioRef.current.pause();
        welcomeAudioRef.current.currentTime = 0;
      } catch(e) { /* ignore */ }
      setWelcomeInterrupted(true);
    }
  }, []);

  const stopAllAudios = useCallback(() => {
    stopWelcomeAudio();
    setCurrentPlaying(null);
    // Si tienes logic para pausar otros audios globales, añádela aquí
    // Ej: window.stopAllColumnAudios && window.stopAllColumnAudios();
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
      try {
        audio.volume = 0.7;
        audio.preload = 'auto';
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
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
                      if (!welcomeInterrupted) setCurrentPlaying(null);
                    };
                  })
                  .catch(e => console.log('Error after interaction:', e));
              };
              document.addEventListener('click', handleUserInteraction);
              document.addEventListener('touchstart', handleUserInteraction);
            });
        }
      } catch (e) {
        console.error("Error setup welcome audio:", e);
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
      const timer = setTimeout(() => setWelcomeInterrupted(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [welcomeInterrupted]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        if ((showVideoCall || showPqrsfVideoCall) && callClosing) {
          setShowVideoCall(false);
          setShowPqrsfVideoCall(false);
          setCallClosing(false);
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [showVideoCall, showPqrsfVideoCall, callClosing]);

  // ---------------- columnas: usar noticias si existen ----------------
  const getAudioFor = (slugFallback) => {
    const found = newsList.find(n =>
      n.title && n.title.toLowerCase().includes(slugFallback)
    );
    return found && found.audio_url ? found.audio_url : `/audio/${slugFallback}.mp3`;
  };

  const columnsData = [
    {
      id: 1,
      title: "PQRSF",
      phoneNumber: "+573001234567",
      audio: getAudioFor('pqrsf'),
      isSpecial: false,
      onPqrsfCall: startPqrsfVideoCall
    },
    {
      id: 2,
      title: "CITAS",
      phoneNumber: "+573001234568",
      audio: getAudioFor('citas'),
      isSpecial: false,
      onStartVideoCall: startVideoCall
    },
    {
      id: 3,
      title: "INFORMACIÓN",
      phoneNumber: "+573001234569",
      audio: getAudioFor('informacion'),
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

        {/* Mostrar las noticias (opcional, accesible) */}
        <section style={{ marginTop: 20, padding: 12 }}>
          <h2 className="sr-only">Noticias</h2>
          <NewsList limit={2} />
        </section>
      </main>

      {!isMobile && (
        <div className="admin-link-floating">
          <a href="/admin" target="_blank" rel="noopener noreferrer" aria-label="Acceso para agentes">
            🔗 Acceso Agentes
          </a>
        </div>
      )}

      {showVideoCall && (
        <JitsiUniversal
          key="citas-video-call"
          onClose={closeVideoCall}
          isHost={false}
          callType="citas"
        />
      )}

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

export default MainApp;
