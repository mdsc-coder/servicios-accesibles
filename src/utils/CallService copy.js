// Servicio para manejar llamadas - Versión SIMPLIFICADA con más logs
class CallService {
  constructor() {
    this.isOpening = false;
    this.lastWindow = null;
    this.lastUrl = null;
    this.openAttempts = 0;
  }

  // Abrir llamada con seguridad
  openCall(url, options = 'noopener,noreferrer,width=1200,height=800,top=100,left=100') {
    this.openAttempts++;
    console.log(`🔗 CallService - openCall #${this.openAttempts}: ${url}`);
    
    // Si ya hay una ventana abierta para esta URL, enfocarla
    if (this.lastWindow && this.lastUrl === url) {
      try {
        if (!this.lastWindow.closed) {
          console.log('🔍 CallService - Ventana ya existe, enfocando...');
          this.lastWindow.focus();
          return this.lastWindow;
        } else {
          console.log('🔍 CallService - Ventana existente está cerrada');
          this.lastWindow = null;
          this.lastUrl = null;
        }
      } catch (error) {
        console.log('⚠️ CallService - No se pudo enfocar ventana existente:', error);
      }
    }
    
    // Prevenir aperturas simultáneas
    if (this.isOpening) {
      console.log('⚠️ CallService - Ya se está abriendo una llamada');
      return null;
    }
    
    this.isOpening = true;
    console.log('🔗 CallService - Llamando a window.open()...');

    try {
      console.log('🔗 CallService - Abriendo ventana con opciones:', options);
      const newWindow = window.open(url, '_blank', options);
      
      if (newWindow) {
        console.log('✅ CallService - window.open() devolvió una ventana');
        this.lastWindow = newWindow;
        this.lastUrl = url;
        
        // Monitorear si la ventana se cierra
        const checkInterval = setInterval(() => {
          try {
            if (newWindow.closed) {
              console.log('🚪 CallService - Ventana cerrada por el usuario');
              clearInterval(checkInterval);
              this.lastWindow = null;
              this.lastUrl = null;
            }
          } catch (error) {
            // La ventana fue cerrada
            console.log('🚪 CallService - Ventana inaccesible (probablemente cerrada)');
            clearInterval(checkInterval);
            this.lastWindow = null;
            this.lastUrl = null;
          }
        }, 1000);
        
        // Verificar si la ventana se cargó
        setTimeout(() => {
          try {
            if (newWindow.closed) {
              console.log('⚠️ CallService - Ventana se cerró inmediatamente');
            } else {
              console.log('✅ CallService - Ventana parece estar abierta correctamente');
            }
          } catch (error) {
            console.log('⚠️ CallService - Error verificando estado de ventana:', error);
          }
        }, 500);
      } else {
        console.log('❌ CallService - window.open() devolvió NULL - POPUP BLOQUEADO');
        console.log('ℹ️ CallService - Esto puede ser porque:');
        console.log('1. El navegador bloquea ventanas emergentes');
        console.log('2. El usuario tiene un bloqueador de popups');
        console.log('3. La llamada no es desde un evento de usuario');
      }
      
      return newWindow;
    } catch (error) {
      console.error('❌ CallService - Error abriendo ventana:', error);
      return null;
    } finally {
      // Resetear después de un tiempo
      setTimeout(() => {
        this.isOpening = false;
      }, 500);
    }
  }

    // Abrir llamada con pantalla intermedia accesible (NO BLOQUEA POPUP)
  openCallWithRedirect(url, message = 'Será redirigido a la videollamada') {
    console.log('🔗 CallService - openCallWithRedirect');

    const popup = window.open('', '_blank', 'noopener,noreferrer,width=1200,height=800');

    if (!popup) {
      console.log('❌ Popup bloqueado');
      return null;
    }

    popup.document.write(`
      <html>
        <head>
          <title>Redirigiendo…</title>
          <meta charset="utf-8"/>
          <style>
            body {
              font-family: Arial, sans-serif;
              background: #1a365d;
              color: white;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div>
            <h2>${message}</h2>
            <p>La llamada se abrirá automáticamente</p>
          </div>

          <script>
            setTimeout(() => {
              window.location.href = "${url}";
            }, 3000);
          </script>
        </body>
      </html>
    `);

    popup.document.close();
    return popup;
  }

  // Cerrar todas las ventanas
  closeAllWindows() {
    try {
      if (this.lastWindow && !this.lastWindow.closed) {
        this.lastWindow.close();
        console.log('✅ CallService - Ventana cerrada manualmente');
      }
    } catch (error) {
      console.error('Error cerrando ventana:', error);
    }
    
    this.lastWindow = null;
    this.lastUrl = null;
    this.isOpening = false;
  }

  // Verificar si hay ventanas activas
  hasActiveWindows() {
    try {
      return this.lastWindow && !this.lastWindow.closed;
    } catch {
      return false;
    }
  }
}

// Instancia singleton
const callService = new CallService();
export default callService;