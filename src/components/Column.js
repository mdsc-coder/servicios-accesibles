import React, { useRef, useState, useEffect, useCallback } from 'react';

const Column = ({ 
  title, 
  phoneNumber, 
  isMobile, 
  audio, 
  columnId, 
  onAudioStart, 
  currentPlaying, 
  stopWelcomeAudio,
  isSpecial = false,
  onPqrsfCall,
  onStartVideoCall,
  onInformationClick
}) => {
  const touchStartRef = useRef(0);
  const audioRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const touchTimerRef = useRef(null);
  const indicatorTimerRef = useRef(null);
  const [showLongPressIndicator, setShowLongPressIndicator] = useState(false);
  const [isProcessingClick, setIsProcessingClick] = useState(false);

  useEffect(() => {
    console.log(`🎵 Column ${title} - currentPlaying cambió a:`, currentPlaying);
    if (currentPlaying !== columnId && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsHovering(false);
    }
  }, [currentPlaying, columnId, title]);

  useEffect(() => {
    return () => {
      if (touchTimerRef.current) {
        clearTimeout(touchTimerRef.current);
      }
      if (indicatorTimerRef.current) {
        clearTimeout(indicatorTimerRef.current);
      }
    };
  }, []);

  const playAudio = useCallback(() => {
    if (audioRef.current && audio) {
      console.log(`🎵 Column ${title} - Intentando reproducir audio: ${audio}`);
      
      try {
        if (currentPlaying === 'welcome') {
          console.log(`🎵 Column ${title} - Deteniendo audio de bienvenida`);
          stopWelcomeAudio();
        }
        
        console.log(`🎵 Column ${title} - Llamando onAudioStart con columnId:`, columnId);
        onAudioStart(columnId);
        
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        
        audioRef.current.play()
          .then(() => {
            console.log(`✅ Column ${title} - Audio reproducido con éxito`);
          })
          .catch(error => {
            console.log(`❌ Column ${title} - Error reproduciendo audio:`, error);
            setIsHovering(false);
            setIsTouching(false);
          });
      } catch (error) {
        console.log(`❌ Column ${title} - Error con el audio:`, error);
        setIsHovering(false);
        setIsTouching(false);
      }
    } else {
      console.log(`❌ Column ${title} - No hay audioRef o audio disponible`);
    }
  }, [audio, columnId, currentPlaying, title, onAudioStart, stopWelcomeAudio]);

  const handleMouseEnter = useCallback(() => {
    if (!isMobile && audio && !isProcessingClick) {
      console.log(`🖱️ Column ${title} - Mouse enter, reproduciendo audio`);
      setIsHovering(true);
      playAudio();
    }
  }, [isMobile, audio, title, playAudio, isProcessingClick]);

  const handleMouseLeave = useCallback(() => {
    if (!isMobile) {
      console.log(`🖱️ Column ${title} - Mouse leave`);
      setIsHovering(false);
    }
  }, [isMobile, title]);

  const handleClick = useCallback((e) => {
    if (isProcessingClick) {
      console.log(`⚠️ Column ${title} - Click bloqueado, ya se está procesando`);
      return;
    }
    
    console.log(`🖱️ Column ${title} - Click detectado, isMobile: ${isMobile}`);
    
    setIsProcessingClick(true);
    
    e.preventDefault();
    e.stopPropagation();
    
    if (!isMobile) {
      if (title === 'PQRSF' && onPqrsfCall) {
        console.log(`🖱️ Column ${title} - Es PQRSF, llamando onPqrsfCall`);
        setTimeout(() => {
          onPqrsfCall();
          setIsProcessingClick(false);
        }, 300);
      }
      else if (title === 'CITAS' && onStartVideoCall) {
        console.log(`🖱️ Column ${title} - Es CITAS, llamando onStartVideoCall`);
        
        setTimeout(() => {
          onStartVideoCall();
          setIsProcessingClick(false);
        }, 300);
      }
      else if (title === 'INFORMACIÓN' && onInformationClick) {
        console.log(`🖱️ Column ${title} - Es INFORMACIÓN, llamando onInformationClick`);
        
        setTimeout(() => {
          onInformationClick();
          setIsProcessingClick(false);
        }, 300);
      } else {
        console.log(`🖱️ Column ${title} - No es especial, solo reproducir audio`);
        setIsProcessingClick(false);
      }
    } else {
      console.log(`📱 Column ${title} - Es móvil, click ignorado (se usa touch)`);
      setIsProcessingClick(false);
    }
  }, [isMobile, title, onPqrsfCall, onStartVideoCall, onInformationClick, isProcessingClick]);

  const handleLongPress = useCallback(() => {
    if (isProcessingClick) {
      console.log(`⚠️ Column ${title} - Long press bloqueado, ya procesando`);
      return;
    }
    
    if (isMobile && title === 'PQRSF' && onPqrsfCall) {
      console.log(`📱 Column ${title} - Toque LARGO (2 seg) en PQRSF`);
      setIsProcessingClick(true);
      
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      
      setTimeout(() => {
        onPqrsfCall();
        setIsProcessingClick(false);
      }, 300);
    } 
    else if (isMobile && title === 'CITAS' && onStartVideoCall) {
      console.log(`📱 Column ${title} - Toque LARGO (2 seg) en CITAS`);
      setIsProcessingClick(true);
      
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      
      setTimeout(() => {
        onStartVideoCall();
        setIsProcessingClick(false);
      }, 300);
    } 
    else if (isMobile && title === 'INFORMACIÓN' && onInformationClick) {
      console.log(`📱 Column ${title} - Toque LARGO (2 seg) en INFORMACIÓN`);
      setIsProcessingClick(true);
      
      setTimeout(() => {
        onInformationClick();
        setIsProcessingClick(false);
      }, 300);
    }
  }, [isMobile, title, onPqrsfCall, onStartVideoCall, onInformationClick, isProcessingClick]);

  const handleTouchStart = useCallback((e) => {
    if (!isMobile) return;
    
    if (isProcessingClick) {
      console.log(`⚠️ Column ${title} - Touch start bloqueado, ya procesando`);
      return;
    }
    
    console.log(`📱 Column ${title} - Touch start`);
    e.preventDefault();
    touchStartRef.current = e.timeStamp;
    setIsTouching(true);
    
    if (indicatorTimerRef.current) {
      clearTimeout(indicatorTimerRef.current);
    }
    
    indicatorTimerRef.current = setTimeout(() => {
      setShowLongPressIndicator(true);
    }, 1000);
    
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
    }
    
    touchTimerRef.current = setTimeout(() => {
      handleLongPress();
    }, 2000);
  }, [isMobile, isProcessingClick, title, handleLongPress]);

  const handleTouchEnd = useCallback((e) => {
    if (!isMobile) return;
    
    console.log(`📱 Column ${title} - Touch end`);
    e.preventDefault();
    const touchDuration = e.timeStamp - touchStartRef.current;
    
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    
    if (indicatorTimerRef.current) {
      clearTimeout(indicatorTimerRef.current);
      indicatorTimerRef.current = null;
    }
    
    if (isProcessingClick) {
      console.log(`⚠️ Column ${title} - Touch end bloqueado, ya procesando`);
      return;
    }
    
    if (touchDuration < 2000) {
      if (title === 'PQRSF' || title === 'CITAS' || title === 'INFORMACIÓN') {
        console.log(`📱 Column ${title} - Toque corto - Reproduciendo audio`);
        playAudio();
      }
    }
    
    setIsTouching(false);
    setShowLongPressIndicator(false);
  }, [isMobile, title, playAudio, isProcessingClick]);

  const getInstructionText = useCallback(() => {
    if (isMobile && !isTouching) {
      if (title === 'PQRSF') {
        return 'Toque: audio • Mantenga 3s: videollamada PQRSF';
      } else if (title === 'CITAS') {
        return 'Toque: audio • Mantenga 3s: videollamada CITAS';
      } else if (title === 'INFORMACIÓN') {
        return 'Toque: audio • Mantenga 3s: noticias';
      }
      return 'Toque para escuchar audio';
    }
    
    if (!isMobile && !isHovering) {
      if (title === 'PQRSF') {
        return 'Pase el mouse: audio • Click: videollamada PQRSF';
      } else if (title === 'CITAS') {
        return 'Pase el mouse: audio • Click: videollamada CITAS';
      } else if (title === 'INFORMACIÓN') {
        return 'Pase el mouse: audio • Click: noticias';
      }
      return 'Pase el mouse para escuchar audio';
    }
    
    return null;
  }, [isMobile, isTouching, title, isHovering]);

  const getTouchIndicator = useCallback(() => {
    if (isTouching && isMobile) {
      if (showLongPressIndicator && title === 'PQRSF') {
        return (
          <div className="touch-indicator">
            ⏳ Mantenga para videollamada PQRSF...
          </div>
        );
      } else if (showLongPressIndicator && title === 'CITAS') {
        return (
          <div className="touch-indicator">
            ⏳ Mantenga para videollamada CITAS...
          </div>
        );
      } else if (showLongPressIndicator && title === 'INFORMACIÓN') {
        return (
          <div className="touch-indicator">
            ⏳ Mantenga para noticias...
          </div>
        );
      }
      return (
        <div className="touch-indicator">
          {currentPlaying === columnId ? '🔊 Reproduciendo...' : 'Tocando...'}
        </div>
      );
    }
    return null;
  }, [isTouching, isMobile, showLongPressIndicator, title, currentPlaying, columnId]);

  const getHoverIndicator = useCallback(() => {
    if (isHovering && !isMobile) {
      return (
        <div className="hover-indicator">
          🔊 {currentPlaying === columnId ? `Reproduciendo ${title}...` : 'Cargando...'}
        </div>
      );
    }
    return null;
  }, [isHovering, isMobile, currentPlaying, columnId, title]);

  console.log(`🔧 Column ${title} - Renderizando, isProcessingClick: ${isProcessingClick}`);

  return (
    <div 
      className={`column ${isMobile ? 'mobile-column' : ''} ${isHovering ? 'hovering' : ''} ${currentPlaying === columnId ? 'playing' : ''} ${isTouching ? 'touching' : ''} ${isProcessingClick ? 'processing' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      role="button"
      tabIndex={0}
      aria-label={`${title}. ${isMobile ? 
        (title === 'PQRSF' ? 'Toque para escuchar audio, mantenga presionado 2 segundos para iniciar videollamada de PQRSF' : 
         (title === 'CITAS' ? 'Toque para escuchar audio, mantenga presionado 2 segundos para iniciar videollamada de CITAS' : 
          (title === 'INFORMACIÓN' ? 'Toque para escuchar audio, mantenga presionado 2 segundos para abrir noticias' : 'Toque para escuchar audio'))) : 
        (title === 'PQRSF' ? 'Pase el mouse para escuchar información, click para iniciar videollamada de PQRSF' : 
         (title === 'CITAS' ? 'Pase el mouse para escuchar información, click para iniciar videollamada de CITAS' : 
          (title === 'INFORMACIÓN' ? 'Pase el mouse para escuchar información, click para abrir noticias' : 'Pase el mouse para escuchar información')))}`}
    >
      <div className="column-content">
        <h2>{title}</h2>
        {getHoverIndicator()}
        {getTouchIndicator()}
        {getInstructionText() && (
          <div className="instruction-text">
            {getInstructionText()}
          </div>
        )}
        {isProcessingClick && (
          <div className="processing-indicator">
            ⏳ Procesando...
          </div>
        )}
      </div>
      
      {audio && (
        <audio 
          ref={audioRef} 
          preload="metadata"
          style={{ display: 'none' }}
          onEnded={() => {
            console.log(`🎵 Column ${title} - Audio terminado`);
            setIsHovering(false);
          }}
          onError={(e) => console.error(`🚨 Column ${title} - Error de audio:`, e)}
        >
          <source src={audio} type="audio/mpeg" />
          Tu navegador no soporta el elemento de audio.
        </audio>
      )}
    </div>
  );
};

export default Column;