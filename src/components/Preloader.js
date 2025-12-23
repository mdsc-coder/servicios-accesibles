import React from 'react';

const Preloader = () => {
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
};

export default Preloader;