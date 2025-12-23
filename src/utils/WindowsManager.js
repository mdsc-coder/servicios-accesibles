// src/utils/WindowManager.js
class WindowManager {
  static openPopup(url, windowName = 'DailyCoCall', width = 1200, height = 800) {
    console.log('🪟 WindowManager - Abriendo ventana:', url);
    
    // Calcular posición centrada
    const left = Math.max(0, (window.screen.width - width) / 2);
    const top = Math.max(0, (window.screen.height - height) / 2);
    
    // Configuración de la ventana
    const windowFeatures = `
      width=${width},
      height=${height},
      left=${left},
      top=${top},
      menubar=no,
      toolbar=no,
      location=no,
      status=no,
      resizable=yes,
      scrollbars=yes
    `;
    
    try {
      // Abrir la ventana
      const newWindow = window.open(url, windowName, windowFeatures);
      
      if (!newWindow) {
        console.error('❌ WindowManager - Ventana bloqueada por el navegador');
        return {
          success: false,
          error: 'popup_blocked',
          message: 'El navegador bloqueó la ventana emergente.'
        };
      }
      
      // Verificar si realmente se abrió
      setTimeout(() => {
        if (newWindow.closed) {
          console.warn('⚠️ La ventana se cerró inmediatamente');
        }
      }, 500);
      
      console.log('✅ WindowManager - Ventana abierta exitosamente');
      return {
        success: true,
        window: newWindow
      };
      
    } catch (error) {
      console.error('❌ WindowManager - Error abriendo ventana:', error);
      return {
        success: false,
        error: error.message,
        message: 'Error al abrir la ventana.'
      };
    }
  }
  
  static isPopupBlocked() {
    // Verificar si las ventanas emergentes están bloqueadas
    const testWindow = window.open('', '_blank', 'width=100,height=100');
    
    if (!testWindow) {
      return true;
    }
    
    // Cerrar la ventana de prueba
    testWindow.close();
    return false;
  }
  
  static showPopupInstructions() {
    const instructions = `
¡Permite ventanas emergentes para una mejor experiencia!

🔒 EN CHROME:
1. Haz clic en el candado (🔒) en la barra de direcciones
2. Selecciona "Permitir ventanas emergentes y redireccionamientos"
3. También puedes hacer clic en "Configuración del sitio"

📱 EN MÓVIL:
1. Toca el botón de menú (⋮ o ⚙)
2. Ve a Configuración del sitio
3. Activa "Ventanas emergentes"

🔄 SOLUCIÓN ALTERNATIVA:
• Mantén presionado el enlace
• Selecciona "Abrir en nueva pestaña"

O haz clic en "Abrir manualmente" en la aplicación.
    `;
    
    alert(instructions);
  }
  
  static checkAndEnablePopups() {
    if (this.isPopupBlocked()) {
      console.warn('⚠️ Las ventanas emergentes están bloqueadas');
      this.showPopupInstructions();
      return false;
    }
    return true;
  }
  
  static openWithFallback(url) {
    console.log('🔗 WindowManager - Abriendo URL con fallback:', url);
    
    // Intentar abrir normalmente
    const result = this.openPopup(url);
    
    if (result.success) {
      return result;
    }
    
    // Fallback 1: Intentar con un click simulado (requiere interacción del usuario)
    console.log('🔄 Intentando fallback 1: window.location');
    
    // Fallback 2: Mostrar instrucciones y copiar enlace
    this.showPopupInstructions();
    
    // Fallback 3: Copiar enlace al portapapeles
    try {
      navigator.clipboard.writeText(url)
        .then(() => {
          console.log('📋 URL copiada al portapapeles');
        })
        .catch(err => {
          console.error('❌ No se pudo copiar la URL:', err);
        });
    } catch (error) {
      console.error('❌ Error al copiar URL:', error);
    }
    
    return result;
  }
  
  static getBrowserInstructions() {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (userAgent.indexOf('chrome') > -1) {
      return {
        browser: 'Chrome',
        steps: [
          '1. Haz clic en el candado (🔒) en la barra de direcciones',
          '2. Selecciona "Permitir ventanas emergentes y redireccionamientos"',
          '3. También puedes hacer clic en "Configuración del sitio"'
        ]
      };
    } else if (userAgent.indexOf('firefox') > -1) {
      return {
        browser: 'Firefox',
        steps: [
          '1. Haz clic en el ícono de información (i) en la barra de direcciones',
          '2. Selecciona "Permitir ventanas emergentes"',
          '3. También puedes ir a Preferencias > Privacidad y Seguridad'
        ]
      };
    } else if (userAgent.indexOf('safari') > -1) {
      return {
        browser: 'Safari',
        steps: [
          '1. Ve a Safari > Preferencias',
          '2. Selecciona la pestaña "Seguridad"',
          '3. Desmarca "Bloquear ventanas emergentes"'
        ]
      };
    } else {
      return {
        browser: 'Tu navegador',
        steps: [
          '1. Busca en la configuración la opción de "ventanas emergentes"',
          '2. Permite ventanas emergentes para este sitio',
          '3. Recarga la página'
        ]
      };
    }
  }
}

export default WindowManager;