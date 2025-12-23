import React, { useState, useEffect, useRef, useCallback } from 'react';

const InformationDetail = ({ onBack, isMobile, stopAllAudios, onAudioStart, currentPlaying }) => {
  const [news1, setNews1] = useState(null);
  const [news2, setNews2] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playingNews, setPlayingNews] = useState(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const inactivityTimeoutRef = useRef(null);
  
  const audioRef1 = useRef(null);
  const audioRef2 = useRef(null);

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = () => {
    try {
      const storedNews1 = localStorage.getItem('news_1');
      const storedNews2 = localStorage.getItem('news_2');
      
      if (storedNews1) {
        const parsed = JSON.parse(storedNews1);
        setNews1(parsed);
      }
      
      if (storedNews2) {
        const parsed = JSON.parse(storedNews2);
        setNews2(parsed);
      }
      
      // Si no hay noticias guardadas, usar valores por defecto
      if (!storedNews1) {
        setNews1({
          id: 1,
          title: "ATENCIÓN POBLACIÓN PREFERENCIAL DE LUNES A VIERNES",
          description: "Todas las personas con limitaciones visuales son parte de la población preferencial y tienen derecho a solicitar sus servicios de salud de 3 a 4 pm en cualquiera d elos 5 centros de atención en salud",
          audioFileName: "noticia1.mp3",
          date: "2025-12-15"
        });
      }
      
      if (!storedNews2) {
        setNews2({
          id: 2,
          title: "VACÚNATE HOY MISMO CON LA ESE JAIME ALVARADO Y CASTILLA",
          description: "Protégete de los virus como la Influenza, la Fiebre Amarila y el COVID-19,  te eperamos en el Centro de Salud Comuna 3 o Materno Infantil",
          audioFileName: "noticia2.mp3",
          date: "2025-12-15"
        });
      }
    } catch (error) {
      console.error("Error cargando noticias:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAudioUrl = (audioFileName) => {
    if (!audioFileName) return '/audio/noticia1.mp3';
    
    // Verificar si el archivo existe en /public/audio/
    // Si no existe, usar uno por defecto
    return `/audio/${audioFileName}`;
  };

  // ========== TEMPORIZADOR DE INACTIVIDAD ==========
  const resetInactivityTimer = useCallback(() => {
    console.log('🔄 Información - Reseteando temporizador de inactividad (10 segundos)');
    
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
      inactivityTimeoutRef.current = null;
    }
    
    if (!isAudioPlaying) {
      inactivityTimeoutRef.current = setTimeout(() => {
        console.log('⏰ 10 segundos de inactividad en Información - Regresando');
        
        if (audioRef1.current) {
          audioRef1.current.pause();
          audioRef1.current.currentTime = 0;
        }
        if (audioRef2.current) {
          audioRef2.current.pause();
          audioRef2.current.currentTime = 0;
        }
        
        if (stopAllAudios) {
          stopAllAudios();
        }
        
        setIsAudioPlaying(false);
        setPlayingNews(null);
        onBack();
      }, 10000);
    } else {
      console.log('⏸️ Información - Temporizador pausado porque hay audio reproduciéndose');
    }
  }, [isAudioPlaying, stopAllAudios, onBack]);

  useEffect(() => {
    console.log('⏰ Información - Configurando temporizador de inactividad');
    
    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'click', 'touchmove', 'pointerdown'];
    
    const handleActivity = () => {
      resetInactivityTimer();
    };
    
    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity);
    });
    
    resetInactivityTimer();
    
    return () => {
      console.log('🧹 Información - Limpiando temporizador de inactividad');
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
      
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [resetInactivityTimer]);

  useEffect(() => {
    if (!isAudioPlaying && playingNews === null) {
      console.log('🎵 Información - Audio terminado, iniciando temporizador de 10 segundos');
      resetInactivityTimer();
    }
  }, [isAudioPlaying, playingNews, resetInactivityTimer]);

  const playNewsAudio = (newsNumber) => {
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
      inactivityTimeoutRef.current = null;
      console.log('⏸️ Información - Temporizador detenido por reproducción de audio');
    }
    
    if (newsNumber === 1 && audioRef2.current && playingNews === 2) {
      audioRef2.current.pause();
      audioRef2.current.currentTime = 0;
      setIsAudioPlaying(false);
    } else if (newsNumber === 2 && audioRef1.current && playingNews === 1) {
      audioRef1.current.pause();
      audioRef1.current.currentTime = 0;
      setIsAudioPlaying(false);
    }
    
    setPlayingNews(newsNumber);
    
    let audioElement = null;
    
    if (newsNumber === 1) {
      onAudioStart(`news-1`);
      audioElement = audioRef1.current;
      
      // Configurar la fuente del audio
      if (audioElement) {
        audioElement.src = getAudioUrl(news1?.audioFileName);
      }
    } else if (newsNumber === 2) {
      onAudioStart(`news-2`);
      audioElement = audioRef2.current;
      
      // Configurar la fuente del audio
      if (audioElement) {
        audioElement.src = getAudioUrl(news2?.audioFileName);
      }
    }
    
    if (audioElement) {
      try {
        audioElement.play()
          .then(() => {
            console.log(`✅ Información - Audio noticia ${newsNumber} reproducido`);
            setIsAudioPlaying(true);
          })
          .catch(error => {
            console.error(`Error reproduciendo noticia ${newsNumber}:`, error);
            setPlayingNews(null);
            setIsAudioPlaying(false);
          });
      } catch (error) {
        console.error(`Error reproduciendo noticia ${newsNumber}:`, error);
        setPlayingNews(null);
        setIsAudioPlaying(false);
      }
    }
  };

  const stopAllNewsAudio = () => {
    if (audioRef1.current) {
      audioRef1.current.pause();
      audioRef1.current.currentTime = 0;
    }
    if (audioRef2.current) {
      audioRef2.current.pause();
      audioRef2.current.currentTime = 0;
    }
    setPlayingNews(null);
    setIsAudioPlaying(false);
  };

  const handleAudioEnd = () => {
    console.log('⏹️ Información - Audio terminado');
    setPlayingNews(null);
    setIsAudioPlaying(false);
  };

  const handleAudioError = (newsNumber, error) => {
    console.error(`Error audio noticia ${newsNumber}:`, error);
    setPlayingNews(null);
    setIsAudioPlaying(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="information-detail-view">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Cargando noticias...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="information-detail-view">
      <div className="back-button-container">
        <button 
          className="back-button"
          onClick={() => {
            if (inactivityTimeoutRef.current) {
              clearTimeout(inactivityTimeoutRef.current);
            }
            stopAllNewsAudio();
            onBack();
          }}
          aria-label="Volver a la vista principal"
        >
          ← Volver
        </button>
        <h1 className="detail-title">📰 NOTICIAS INFORMATIVAS</h1>
        <div className="inactivity-indicator">
          ⏰ {isAudioPlaying ? 'Audio reproduciéndose (temporizador pausado)' : 'Regresará en 10 segundos sin actividad'}
        </div>
        {!isMobile && (
          <div className="whatsapp-info">
            <span>🎧 Audios informativos</span>
          </div>
        )}
      </div>

      <main className="information-main-content">
        <div className={`information-container ${isMobile ? 'mobile-layout' : 'desktop-layout'}`}>
          
          {!isMobile ? (
            <div className="information-desktop-columns">
              <div 
                className={`information-item news-1 ${playingNews === 1 ? 'playing' : ''}`}
                onClick={() => {
                  if (playingNews === 1) {
                    stopAllNewsAudio();
                  } else {
                    playNewsAudio(1);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Noticia 1: ${news1?.title}. Click para escuchar audio`}
              >
                <div className="news-content-wrapper">
                  <div className="news-number">1</div>
                  <div className="news-title">{news1?.title || "Noticia 1"}</div>
                  <div className="news-description">
                    {news1?.description || "Descripción de la noticia 1"}
                  </div>
                  <div className="news-date">
                    📅 {news1?.date ? formatDate(news1.date) : "Fecha no disponible"}
                  </div>
                  <div className="news-audio-indicator">
                    {playingNews === 1 ? '⏸️ Pausar audio' : '▶️ Haz click para escuchar'}
                  </div>
                  <div className="news-audio-file">
                    <small>Archivo: {news1?.audioFileName || 'noticia1.mp3'}</small>
                  </div>
                </div>
              </div>

              <div 
                className={`information-item news-2 ${playingNews === 2 ? 'playing' : ''}`}
                onClick={() => {
                  if (playingNews === 2) {
                    stopAllNewsAudio();
                  } else {
                    playNewsAudio(2);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Noticia 2: ${news2?.title}. Click para escuchar audio`}
              >
                <div className="news-content-wrapper">
                  <div className="news-number">2</div>
                  <div className="news-title">{news2?.title || "Noticia 2"}</div>
                  <div className="news-description">
                    {news2?.description || "Descripción de la noticia 2"}
                  </div>
                  <div className="news-date">
                    📅 {news2?.date ? formatDate(news2.date) : "Fecha no disponible"}
                  </div>
                  <div className="news-audio-indicator">
                    {playingNews === 2 ? '⏸️ Pausar audio' : '▶️ Haz click para escuchar'}
                  </div>
                  <div className="news-audio-file">
                    <small>Archivo: {news2?.audioFileName || 'noticia2.mp3'}</small>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="information-mobile-columns">
              <div 
                className={`information-mobile-item news-1 ${playingNews === 1 ? 'playing' : ''}`}
                onTouchStart={() => {
                  if (playingNews === 1) {
                    stopAllNewsAudio();
                  } else {
                    playNewsAudio(1);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Noticia 1: ${news1?.title}. Toque para escuchar audio`}
              >
                <div className="news-content-wrapper">
                  <div className="news-number">1</div>
                  <div className="news-title">{news1?.title || "Noticia 1"}</div>
                  <div className="news-description">
                    {news1?.description || "Descripción de la noticia 1"}
                  </div>
                  <div className="news-audio-indicator">
                    {playingNews === 1 ? '⏸️ Pausando...' : '👆 Toque para escuchar'}
                  </div>
                </div>
              </div>

              <div 
                className={`information-mobile-item news-2 ${playingNews === 2 ? 'playing' : ''}`}
                onTouchStart={() => {
                  if (playingNews === 2) {
                    stopAllNewsAudio();
                  } else {
                    playNewsAudio(2);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Noticia 2: ${news2?.title}. Toque para escuchar audio`}
              >
                <div className="news-content-wrapper">
                  <div className="news-number">2</div>
                  <div className="news-title">{news2?.title || "Noticia 2"}</div>
                  <div className="news-description">
                    {news2?.description || "Descripción de la noticia 2"}
                  </div>
                  <div className="news-audio-indicator">
                    {playingNews === 2 ? '⏸️ Pausando...' : '👆 Toque para escuchar'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>



      {/* Audio elements */}
      <audio
        ref={audioRef1}
        preload="metadata"
        style={{ display: 'none' }}
        onEnded={handleAudioEnd}
        onPause={() => {
          console.log('⏸️ Información - Audio noticia 1 pausado');
          if (playingNews === 1) {
            setIsAudioPlaying(false);
          }
        }}
        onError={(e) => handleAudioError(1, e)}
      />
      
      <audio
        ref={audioRef2}
        preload="metadata"
        style={{ display: 'none' }}
        onEnded={handleAudioEnd}
        onPause={() => {
          console.log('⏸️ Información - Audio noticia 2 pausado');
          if (playingNews === 2) {
            setIsAudioPlaying(false);
          }
        }}
        onError={(e) => handleAudioError(2, e)}
      />
    </div>
  );
};

export default InformationDetail;