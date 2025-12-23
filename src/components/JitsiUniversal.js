import React, { useState, useEffect, useCallback, useRef } from 'react';
import './JitsiUniversal.css';
import callControlAPI from '../utils/CallControlAPI';
import notificationService from '../utils/NotificationService';


const JitsiUniversal = ({ onClose, isHost = false, callType = 'citas' }) => {
  console.log('🎬 JitsiUniversal - INIT', { callType, isHost });

  const [redirecting, setRedirecting] = useState(false);
  const [windowBlocked, setWindowBlocked] = useState(false);
  const [manualRedirectDone, setManualRedirectDone] = useState(false);
  const [callEndedByAsesor, setCallEndedByAsesor] = useState(false);

  const userLeftRef = useRef(false);
  const pollingStartedRef = useRef(false);

  const roomConfig = {
    roomName: callType === 'pqrsf'
      ? 'servicios-accesibles-pqrsf'
      : 'servicios-accesibles',
    url: callType === 'pqrsf'
      ? 'https://callvideoese.daily.co/servicios-accesibles-pqrsf'
      : 'https://callvideoese.daily.co/servicios-accesibles',
    color: callType === 'pqrsf' ? '#4C51BF' : '#6652FE'
  };

  const notifyAdmin = useCallback(async () => {
  try {
    console.log('📤 Enviando notificación a admin (MySQL)');

    await notificationService.sendNotification(`call_${callType}`, {
  room: roomConfig.roomName,
  time: new Date().toLocaleTimeString(),
  timestamp: new Date().toISOString(),
  device: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop',
  userAgent: navigator.userAgent.substring(0, 80)
});

    console.log('✅ Notificación enviada correctamente');
  } catch (e) {
    console.error('❌ Error enviando notificación', e);
  }
}, [callType, roomConfig.roomName]);


  /* =======================
     POLLING (USUARIO)
  ======================= */
  useEffect(() => {
    if (isHost || pollingStartedRef.current) return;

    pollingStartedRef.current = true;
    console.log('🔄 Usuario - Iniciando polling');

    callControlAPI.startPolling(
      callType,
      shouldEnd => {
        if (shouldEnd && !userLeftRef.current) {
          console.log('🛑 Asesor terminó la llamada');
          handleCallEndedByAsesor();
        }
      },
      5000
    );

    return () => callControlAPI.stopPolling(callType);
  }, [isHost, callType]);

  const handleCallEndedByAsesor = () => {
    userLeftRef.current = true;
    setCallEndedByAsesor(true);

    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance(
        'El asesor ha terminado la llamada. Serás redirigido.'
      );
      msg.lang = 'es-ES';
      window.speechSynthesis.speak(msg);
    }

    setTimeout(() => handleCloseModal(), 6000);
  };

  /* =======================
     ABRIR DAILY.CO
  ======================= */
  const openDailyWindow = useCallback(() => {
    console.log('🔗 Abriendo Daily:', roomConfig.url);

    const w = window.open(
      roomConfig.url,
      '_blank',
      'noopener,noreferrer,width=1200,height=800'
    );

    if (!w) {
      console.warn('❌ Popup bloqueado');
      setWindowBlocked(true);
      return false;
    }

    return true;
  }, [roomConfig.url]);

  /* =======================
     EFECTO PRINCIPAL (USUARIO)
     👉 NO NOTIFICA
     👉 SOLO REDIRIGE
  ======================= */
  useEffect(() => {
    if (isHost || userLeftRef.current) return;

    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance(
        callType === 'pqrsf'
          ? 'Conectando con el asesor de PQRSF'
          : 'Conectando con el asesor de CITAS'
      );
      msg.lang = 'es-ES';
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }

    setTimeout(async () => {
  if (userLeftRef.current) return;

  // 🔔 NOTIFICAR PRIMERO
  await notifyAdmin();

  // 🎥 LUEGO abrir la llamada
  const ok = openDailyWindow();
  if (ok) {
    setRedirecting(true);
    setManualRedirectDone(true);
    setTimeout(() => handleCloseModal(), 1200);
  }
}, 600);
  }, [isHost, callType, openDailyWindow]);

  /* =======================
     ADMIN ACTIONS
  ======================= */
const openAsAdmin = () => {
  if (!callType) {
    console.error('❌ openAsAdmin: callType requerido pero no está definido');
    alert('Error interno: tipo de llamada inválido');
    return;
  }

  callControlAPI.startCall(callType, roomConfig.roomName, 'admin');
  openDailyWindow();
  setTimeout(() => handleCloseModal(), 1000);
};

  const endCallForAll = async () => {
    await callControlAPI.endCall(callType, 'asesor');
    handleCloseModal();
  };

  /* =======================
     CERRAR MODAL
  ======================= */
  const handleCloseModal = useCallback(() => {
    userLeftRef.current = true;
    callControlAPI.stopPolling(callType);
    onClose();
  }, [onClose, callType]);

  /* =======================
     UI ESPECIAL FIN LLAMADA
  ======================= */
  if (callEndedByAsesor && !isHost) {
    return (
      <div className="jitsi-universal-overlay">
        <div className="jitsi-universal-container">
          <h2>📞 Llamada finalizada</h2>
          <p>El asesor terminó la llamada.</p>
          <button onClick={handleCloseModal}>← Volver</button>
        </div>
      </div>
    );
  }

  /* =======================
     RENDER
  ======================= */
  return (
    <div className="jitsi-universal-overlay">
      <div className="jitsi-universal-container">
        <h2>
          {isHost ? '👨‍💼 ASESOR' : '📞 USUARIO'} –{' '}
          {callType === 'pqrsf' ? 'PQRSF' : 'CITAS'}
        </h2>

        {!isHost && (
  <div style={{ marginBottom: '20px' }}>
    <p style={{ fontSize: '1.2rem', fontWeight: 500 }}>
      {redirecting
        ? '🎥 Abriendo videollamada…'
        : '⏳ Conectando con un asesor'}
    </p>
    <div style={{
      marginTop: '12px',
      height: '6px',
      width: '100%',
      background: '#e2e8f0',
      borderRadius: '999px',
      overflow: 'hidden'
    }}>
      <div style={{
        width: redirecting ? '100%' : '60%',
        height: '100%',
        background: 'linear-gradient(90deg,#6652fe,#4c51bf)',
        transition: 'width 0.6s ease'
      }} />
    </div>
  </div>
)}

        {windowBlocked && (
          <button
            onClick={openDailyWindow}
            style={{ background: '#e53e3e', color: 'white' }}
          >
            🔗 ABRIR MANUALMENTE
          </button>
        )}

        {isHost && (
          <>
            <button onClick={openAsAdmin}>
              🚀 Abrir llamada
            </button>
            <button onClick={endCallForAll}>
              🛑 Terminar llamada
            </button>
          </>
        )}

        <button onClick={handleCloseModal}>
          ✕ Cerrar
        </button>
      </div>
    </div>
  );
};



export default JitsiUniversal;

