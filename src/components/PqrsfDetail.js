import React, { useState, useRef, useEffect, useCallback } from 'react';
import '../App.css';

const PqrsfDetail = ({ onBack, isMobile, stopAllAudios, onAudioStart, currentPlaying }) => {
  const [touchStartTime, setTouchStartTime] = useState(null);
  const [touchingColumn, setTouchingColumn] = useState(null);
  const [showLongPressIndicator, setShowLongPressIndicator] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [currentAudioId, setCurrentAudioId] = useState(null);
  const inactivityTimeoutRef = useRef(null);
  const touchTimerRef = useRef(null);
  const indicatorTimerRef = useRef(null);
  
  const whatsappNumber = "+573163864775";

  const audioRefs = useRef({
    p: React.createRef(),
    q: React.createRef(),
    r: React.createRef(),
    s: React.createRef(),
    f: React.createRef()
  });

  // ========== TEMPORIZADOR DE INACTIVIDAD ==========
  const resetInactivityTimer = useCallback(() => {
    console.log('🔄 PQRSF - Reseteando temporizador de inactividad (10 segundos)');
    
    // Limpiar timeout anterior
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
      inactivityTimeoutRef.current = null;
    }
    
    // Solo iniciar temporizador si NO hay audio reproduciéndose
    if (!isAudioPlaying) {
      inactivityTimeoutRef.current = setTimeout(() => {
        console.log('⏰ 10 segundos de inactividad en PQRSF - Regresando');
        
        // Detener todos los audios
        Object.keys(audioRefs.current).forEach(key => {
          if (audioRefs.current[key]?.current) {
            audioRefs.current[key].current.pause();
            audioRefs.current[key].current.currentTime = 0;
          }
        });
        
        if (stopAllAudios) {
          stopAllAudios();
        }
        
        setIsAudioPlaying(false);
        setCurrentAudioId(null);
        onBack();
      }, 10000); // 10 segundos
    } else {
      console.log('⏸️ PQRSF - Temporizador pausado porque hay audio reproduciéndose');
    }
  }, [isAudioPlaying, stopAllAudios, onBack]);

  useEffect(() => {
    console.log('⏰ PQRSF - Configurando temporizador de inactividad');
    
    // Eventos que resetean el temporizador
    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'click', 'touchmove', 'pointerdown'];
    
    const handleActivity = () => {
      resetInactivityTimer();
    };
    
    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity);
    });
    
    // Iniciar temporizador inicial
    resetInactivityTimer();
    
    return () => {
      console.log('🧹 PQRSF - Limpiando temporizador de inactividad');
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
      
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [resetInactivityTimer]);

  // Cuando el audio termina, iniciar temporizador
  useEffect(() => {
    if (!isAudioPlaying && currentAudioId === null) {
      console.log('🎵 PQRSF - Audio terminado, iniciando temporizador de 10 segundos');
      resetInactivityTimer();
    }
  }, [isAudioPlaying, currentAudioId, resetInactivityTimer]);

  const openWhatsApp = (messageType) => {
    let message = "";
    
    switch(messageType) {
      case 'p':
        message = "Hola, necesito información sobre Peticiones (P)";
        break;
      case 'q':
        message = "Hola, tengo una Queja (Q) que reportar";
        break;
      case 'r':
        message = "Hola, quiero hacer un Reclamo (R)";
        break;
      case 's':
        message = "Hola, tengo una Sugerencia (S)";
        break;
      case 'f':
        message = "Hola, quiero hacer una Felicitación (F)";
        break;
      default:
        message = "Hola, necesito información";
    }
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const playAudio = (columnId) => {
    const audioRef = audioRefs.current[columnId];
    
    if (audioRef && audioRef.current) {
      console.log(`🎵 PQRSF Detail - Reproduciendo audio para: ${columnId}`);
      
      // Detener temporizador de inactividad
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
        inactivityTimeoutRef.current = null;
        console.log('⏸️ PQRSF - Temporizador detenido por reproducción de audio');
      }
      
      // Detener otros audios
      Object.keys(audioRefs.current).forEach(key => {
        if (key !== columnId && audioRefs.current[key]?.current) {
          audioRefs.current[key].current.pause();
          audioRefs.current[key].current.currentTime = 0;
        }
      });
      
      if (onAudioStart) {
        onAudioStart(`pqrsf-${columnId}`);
      }
      
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        
        audioRef.current.play()
          .then(() => {
            console.log(`✅ PQRSF Detail - Audio reproducido para: ${columnId}`);
            setIsAudioPlaying(true);
            setCurrentAudioId(columnId);
          })
          .catch(error => {
            console.log(`❌ PQRSF Detail - Error reproduciendo audio:`, error);
            setIsAudioPlaying(false);
            setCurrentAudioId(null);
          });
      } catch (error) {
        console.log(`❌ PQRSF Detail - Error con el audio:`, error);
        setIsAudioPlaying(false);
        setCurrentAudioId(null);
      }
    }
  };

  const handleAudioEnd = (columnId) => {
    console.log(`⏹️ PQRSF Detail - Audio terminado para: ${columnId}`);
    setIsAudioPlaying(false);
    setCurrentAudioId(null);
  };

  const handleAudioError = (columnId, error) => {
    console.error(`🚨 PQRSF Detail - Error de audio para ${columnId}:`, error);
    setIsAudioPlaying(false);
    setCurrentAudioId(null);
  };

  const pqrsfColumns = [
    {
      id: 'p',
      title: "P",
      phoneNumber: "+573001234570",
      audio: "/audio/peticion.mp3",
      description: "Peticiones",
      whatsappAction: () => openWhatsApp('p')
    },
    {
      id: 'q',
      title: "Q",
      phoneNumber: "+573001234571",
      audio: "/audio/queja.mp3",
      description: "Quejas",
      whatsappAction: () => openWhatsApp('q')
    },
    {
      id: 'r',
      title: "R",
      phoneNumber: "+573001234572",
      audio: "/audio/reclamo.mp3",
      description: "Reclamos",
      whatsappAction: () => openWhatsApp('r')
    },
    {
      id: 's',
      title: "S",
      phoneNumber: "+573001234573",
      audio: "/audio/sugerencia.mp3",
      description: "Sugerencias",
      whatsappAction: () => openWhatsApp('s')
    },
    {
      id: 'f',
      title: "F",
      phoneNumber: "+573001234574",
      audio: "/audio/felicitacion.mp3",
      description: "Felicitaciones",
      whatsappAction: () => openWhatsApp('f')
    }
  ];

  const handleMouseEnter = (columnId) => {
    if (!isMobile) {
      console.log(`🖱️ Hover en PQRSF ${columnId}`);
      playAudio(columnId);
    }
  };

  const handleMouseLeave = () => {};

  const handleClick = (column) => {
    if (!isMobile) {
      console.log(`🖱️ Click en PQRSF ${column.id} - Abriendo WhatsApp`);
      
      // Detener audio actual
      if (audioRefs.current[column.id]?.current) {
        audioRefs.current[column.id].current.pause();
        audioRefs.current[column.id].current.currentTime = 0;
        setIsAudioPlaying(false);
        setCurrentAudioId(null);
      }
      
      column.whatsappAction();
    }
  };

  const handleTouchStart = (column, e) => {
    if (!isMobile) return;
    
    e.preventDefault();
    const startTime = Date.now();
    setTouchStartTime(startTime);
    setTouchingColumn(column.id);
    
    indicatorTimerRef.current = setTimeout(() => {
      setShowLongPressIndicator(true);
    }, 1000);
    
    touchTimerRef.current = setTimeout(() => {
      handleLongPress(column);
    }, 4000);
  };

  const handleTouchEnd = (column, e) => {
    if (!isMobile) return;
    
    e.preventDefault();
    const touchDuration = Date.now() - (touchStartTime || Date.now());
    
    if (indicatorTimerRef.current) {
      clearTimeout(indicatorTimerRef.current);
      indicatorTimerRef.current = null;
    }
    
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    
    if (touchDuration < 4000) {
      console.log(`📱 Toque corto en PQRSF ${column.id} - Reproduciendo audio`);
      playAudio(column.id);
    }
    
    setTouchingColumn(null);
    setShowLongPressIndicator(false);
  };

  const handleLongPress = (column) => {
    if (isMobile) {
      console.log(`📱 Toque LARGO (4 seg) en PQRSF ${column.id} - Abriendo WhatsApp`);
      
      // Detener audio si está sonando
      if (audioRefs.current[column.id]?.current) {
        audioRefs.current[column.id].current.pause();
        audioRefs.current[column.id].current.currentTime = 0;
        setIsAudioPlaying(false);
        setCurrentAudioId(null);
      }
      
      setTouchingColumn(column.id);
      
      setTimeout(() => {
        column.whatsappAction();
        setTouchingColumn(null);
        setShowLongPressIndicator(false);
      }, 300);
    }
  };

  useEffect(() => {
    return () => {
      if (touchTimerRef.current) {
        clearTimeout(touchTimerRef.current);
      }
      if (indicatorTimerRef.current) {
        clearTimeout(indicatorTimerRef.current);
      }
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="pqrsf-detail-view">
      <div className="back-button-container">
        <button 
          className="back-button"
          onClick={() => {
            // Detener todos los audios locales
            Object.keys(audioRefs.current).forEach(key => {
              if (audioRefs.current[key]?.current) {
                audioRefs.current[key].current.pause();
                audioRefs.current[key].current.currentTime = 0;
              }
            });
            
            // Limpiar temporizador
            if (inactivityTimeoutRef.current) {
              clearTimeout(inactivityTimeoutRef.current);
            }
            
            setIsAudioPlaying(false);
            setCurrentAudioId(null);
            
            if (stopAllAudios) {
              stopAllAudios();
            }
            
            onBack();
          }}
          aria-label="Volver a la vista principal"
        >
          ← Volver
        </button>
        <h1 className="detail-title">PQRSF</h1>
        <div className="inactivity-indicator">
          ⏰ {isAudioPlaying ? 'Audio reproduciéndose (temporizador pausado)' : 'Regresará en 10 segundos sin actividad'}
        </div>
        {!isMobile && (
          <div className="whatsapp-info">
            <span>📱 WhatsApp: {whatsappNumber}</span>
          </div>
        )}
      </div>

      <main className="pqrsf-main-content">
        <div className={`pqrsf-container ${isMobile ? 'mobile-layout' : 'desktop-layout'}`}>
          {isMobile ? (
            <div className="pqrsf-mobile-columns">
              {pqrsfColumns.map(column => (
                <div 
                  key={column.id} 
                  className={`pqrsf-mobile-item ${touchingColumn === column.id ? 'touching' : ''}`}
                  onTouchStart={(e) => handleTouchStart(column, e)}
                  onTouchEnd={(e) => handleTouchEnd(column, e)}
                  onTouchCancel={(e) => {
                    if (indicatorTimerRef.current) {
                      clearTimeout(indicatorTimerRef.current);
                      indicatorTimerRef.current = null;
                    }
                    if (touchTimerRef.current) {
                      clearTimeout(touchTimerRef.current);
                      touchTimerRef.current = null;
                    }
                    setTouchingColumn(null);
                    setShowLongPressIndicator(false);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${column.description}. Toque para escuchar audio, mantenga presionado 4 segundos para enviar mensaje por WhatsApp`}
                >
                  <div className="pqrsf-content-wrapper">
                    <div className="pqrsf-letter">{column.title}</div>
                    <div className="pqrsf-description">{column.description}</div>
                    {showLongPressIndicator && touchingColumn === column.id ? (
                      <div className="whatsapp-indicator-small" style={{backgroundColor: '#ff9900'}}>
                        ⏳ Mantenga para WhatsApp...
                      </div>
                    ) : (
                      <div className="whatsapp-indicator-small">
                        💬 Toque: audio • 4s: WhatsApp
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="pqrsf-desktop-columns">
              {pqrsfColumns.map(column => (
                <div 
                  key={column.id} 
                  className="pqrsf-desktop-item"
                  onMouseEnter={() => handleMouseEnter(column.id)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleClick(column)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${column.description}. Pase el mouse para escuchar audio, click para enviar mensaje por WhatsApp`}
                >
                  <div className="pqrsf-content-wrapper">
                    <div className="pqrsf-letter">{column.title}</div>
                    <div className="pqrsf-description">{column.description}</div>
                    <div className="whatsapp-indicator-small">
                      💬 Click para WhatsApp
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <div className={`pqrsf-instructions ${isMobile ? 'mobile-instructions' : 'desktop-instructions'}`}>
        <div className="instructions-container">
          <p><strong>Instrucciones:</strong></p>
          <p>• {isMobile ? 'Toque para escuchar audio • Mantenga 4s para WhatsApp' : 'Pase el mouse para audio • Click para WhatsApp'}</p>
          <p>• Número: {whatsappNumber}</p>
          <p>• {isAudioPlaying ? 'Audio activo - temporizador pausado' : 'Sin actividad por 10 segundos regresa al menú'}</p>
          {isMobile && (
            <p className="back-hint">← Toque "Volver" para regresar al menú principal</p>
          )}
        </div>
      </div>

      {!isMobile && (
        <footer className="pqrsf-footer">
          <p>Vista detallada de PQRSF - Pase el mouse para escuchar audio, click para enviar WhatsApp</p>
        </footer>
      )}

      {pqrsfColumns.map(column => (
        <audio
          key={`audio-${column.id}`}
          ref={audioRefs.current[column.id]}
          preload="metadata"
          style={{ display: 'none' }}
          onEnded={() => handleAudioEnd(column.id)}
          onError={(e) => handleAudioError(column.id, e)}
          onPause={() => {
            console.log(`⏸️ PQRSF - Audio pausado para: ${column.id}`);
            if (currentAudioId === column.id) {
              setIsAudioPlaying(false);
              setCurrentAudioId(null);
            }
          }}
        >
          <source src={column.audio} type="audio/mpeg" />
          Tu navegador no soporta el elemento de audio.
        </audio>
      ))}
    </div>
  );
};

export default PqrsfDetail;