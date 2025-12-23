// Servicio compartido para sincronizar estado de videollamadas
let activeVideoCalls = {
  user: null,
  agent: null
};

let callListeners = [];

export const CitasService = {
  // Registrar una videollamada activa
  registerCall: (type, roomId) => {
    activeVideoCalls[type] = roomId;
    callListeners.forEach(listener => listener(activeVideoCalls));
    console.log(`📞 Call registered - ${type}: ${roomId}`);
  },
  
  // Eliminar registro de videollamada
  unregisterCall: (type) => {
    activeVideoCalls[type] = null;
    callListeners.forEach(listener => listener(activeVideoCalls));
    console.log(`📞 Call unregistered - ${type}`);
  },
  
  // Obtener videollamadas activas
  getActiveCalls: () => ({ ...activeVideoCalls }),
  
  // Verificar si hay videollamada del usuario esperando
  hasWaitingUser: () => activeVideoCalls.user !== null && activeVideoCalls.agent === null,
  
  // Escuchar cambios
  addListener: (listener) => {
    callListeners.push(listener);
    return () => {
      callListeners = callListeners.filter(l => l !== listener);
    };
  }
};