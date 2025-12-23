import React, { useState, useEffect } from 'react';

const NewsAdmin = () => {
  const [news1, setNews1] = useState({
    title: '',
    description: '',
    audioFile: null,
    audioFileName: '',
    date: ''
  });
  
  const [news2, setNews2] = useState({
    title: '',
    description: '',
    audioFile: null,
    audioFileName: '',
    date: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [audioPreview, setAudioPreview] = useState({ news1: null, news2: null });
  const [availableAudios, setAvailableAudios] = useState([]);

  useEffect(() => {
    loadExistingNews();
    loadAvailableAudios();
  }, []);

  const loadAvailableAudios = () => {
    // Lista de audios disponibles en la carpeta /public/audio/
    const audios = [
      'noticia1.mp3',
      'noticia2.mp3',
      'pqrsf.mp3',
      'citas.mp3',
      'informacion.mp3',
      'bienvenida.mp3',
      'peticion.mp3',
      'queja.mp3',
      'reclamo.mp3',
      'sugerencia.mp3',
      'felicitacion.mp3'
    ];
    setAvailableAudios(audios);
  };

  const loadExistingNews = () => {
    try {
      const storedNews1 = localStorage.getItem('news_1');
      const storedNews2 = localStorage.getItem('news_2');
      
      if (storedNews1) {
        const parsed = JSON.parse(storedNews1);
        setNews1(parsed);
        setAudioPreview(prev => ({ ...prev, news1: parsed.audioFileName ? `/audio/${parsed.audioFileName}` : null }));
      }
      
      if (storedNews2) {
        const parsed = JSON.parse(storedNews2);
        setNews2(parsed);
        setAudioPreview(prev => ({ ...prev, news2: parsed.audioFileName ? `/audio/${parsed.audioFileName}` : null }));
      }
    } catch (error) {
      console.error("Error cargando noticias:", error);
    }
  };

  const handleNewsChange = (newsNumber, field, value) => {
    if (newsNumber === 1) {
      setNews1(prev => ({ ...prev, [field]: value }));
    } else {
      setNews2(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleAudioSelect = (newsNumber, fileName) => {
    if (newsNumber === 1) {
      setNews1(prev => ({ 
        ...prev, 
        audioFileName: fileName,
        audioFile: null
      }));
      setAudioPreview(prev => ({ ...prev, news1: `/audio/${fileName}` }));
      setMessage(`✅ Audio seleccionado: ${fileName}`);
    } else {
      setNews2(prev => ({ 
        ...prev, 
        audioFileName: fileName,
        audioFile: null
      }));
      setAudioPreview(prev => ({ ...prev, news2: `/audio/${fileName}` }));
      setMessage(`✅ Audio seleccionado: ${fileName}`);
    }
  };

  const handleAudioUpload = (newsNumber, file) => {
    if (!file) return;
    
    if (file.type !== 'audio/mpeg') {
      setMessage('❌ Solo se permiten archivos MP3');
      return;
    }
    
    // REDUCIR A 5MB MÁXIMO
    if (file.size > 5 * 1024 * 1024) {
      setMessage('❌ El archivo es demasiado grande (máximo 5MB)');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const audioUrl = e.target.result;
      
      if (newsNumber === 1) {
        setNews1(prev => ({ 
          ...prev, 
          audioFile: file,
          audioFileName: file.name
        }));
        setAudioPreview(prev => ({ ...prev, news1: audioUrl }));
      } else {
        setNews2(prev => ({ 
          ...prev, 
          audioFile: file,
          audioFileName: file.name
        }));
        setAudioPreview(prev => ({ ...prev, news2: audioUrl }));
      }
      
      setMessage(`✅ Archivo MP3 cargado: ${file.name}`);
    };
    
    reader.readAsDataURL(file);
  };

  const saveNews = () => {
    setLoading(true);
    setMessage('');
    
    try {
      if (!news1.title || !news1.description) {
        setMessage('❌ Completa todos los campos de la Noticia 1');
        setLoading(false);
        return;
      }
      
      if (!news2.title || !news2.description) {
        setMessage('❌ Completa todos los campos de la Noticia 2');
        setLoading(false);
        return;
      }
      
      // Crear objetos para guardar
      const news1ToSave = {
        title: news1.title,
        description: news1.description,
        audioFileName: news1.audioFileName || 'noticia1.mp3',
        date: news1.date || new Date().toISOString().split('T')[0],
        id: 1,
        updatedAt: new Date().toISOString()
      };
      
      const news2ToSave = {
        title: news2.title,
        description: news2.description,
        audioFileName: news2.audioFileName || 'noticia2.mp3',
        date: news2.date || new Date().toISOString().split('T')[0],
        id: 2,
        updatedAt: new Date().toISOString()
      };
      
      // Guardar en localStorage
      localStorage.setItem('news_1', JSON.stringify(news1ToSave));
      localStorage.setItem('news_2', JSON.stringify(news2ToSave));
      
      // Intentar guardar en Firebase también (sin el archivo binario)
      try {
        fetch('https://servicios-accesibles-default-rtdb.firebaseio.com/news_metadata/news_1.json', {
          method: 'PUT',
          body: JSON.stringify({
            ...news1ToSave,
            audioFile: null // No guardar el archivo binario
          }),
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        fetch('https://servicios-accesibles-default-rtdb.firebaseio.com/news_metadata/news_2.json', {
          method: 'PUT',
          body: JSON.stringify({
            ...news2ToSave,
            audioFile: null // No guardar el archivo binario
          }),
          headers: {
            'Content-Type': 'application/json'
          }
        });
      } catch (firebaseError) {
        console.log('⚠️ No se pudo guardar en Firebase, solo se guardó localmente');
      }
      
      setMessage('✅ Noticias guardadas correctamente');
      
      if ('speechSynthesis' in window) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = 'Noticias actualizadas correctamente';
        msg.lang = 'es-ES';
        window.speechSynthesis.speak(msg);
      }
      
    } catch (error) {
      console.error("Error guardando noticias:", error);
      setMessage('❌ Error al guardar las noticias: ' + error.message);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const clearOldNews = () => {
    try {
      // Mantener solo las noticias actuales
      const currentNews1 = localStorage.getItem('news_1');
      const currentNews2 = localStorage.getItem('news_2');
      
      localStorage.clear();
      
      if (currentNews1) {
        localStorage.setItem('news_1', currentNews1);
      }
      if (currentNews2) {
        localStorage.setItem('news_2', currentNews2);
      }
      
      setMessage('✅ Almacenamiento limpiado correctamente');
      loadExistingNews();
    } catch (error) {
      setMessage('❌ Error al limpiar almacenamiento');
    }
  };

  const resetForm = () => {
    setNews1({
      title: '',
      description: '',
      audioFile: null,
      audioFileName: '',
      date: ''
    });
    
    setNews2({
      title: '',
      description: '',
      audioFile: null,
      audioFileName: '',
      date: ''
    });
    
    setAudioPreview({ news1: null, news2: null });
    setMessage('');
  };

  const playPreview = (audioUrl) => {
    if (!audioUrl) return;
    
    const audio = new Audio(audioUrl);
    audio.play().catch(e => {
      console.error("Error reproduciendo preview:", e);
      setMessage('❌ Error al reproducir el audio');
    });
  };

  const downloadAudio = (fileName) => {
    const link = document.createElement('a');
    link.href = `/audio/${fileName}`;
    link.download = fileName;
    link.click();
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📰 Administrador de Noticias</h2>
      <p style={styles.subtitle}>Actualiza las dos noticias informativas</p>
      
      {message && (
        <div style={{
          ...styles.message,
          background: message.includes('✅') ? '#c6f6d5' : '#fed7d7',
          color: message.includes('✅') ? '#22543d' : '#c53030'
        }}>
          {message}
        </div>
      )}
      
      <div style={styles.newsGrid}>
        {/* Noticia 1 */}
        <div style={styles.newsCard}>
          <h3 style={styles.newsTitle}>📢 Noticia 1</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Título *</label>
            <input
              type="text"
              value={news1.title}
              onChange={(e) => handleNewsChange(1, 'title', e.target.value)}
              placeholder="Título de la noticia"
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Descripción *</label>
            <textarea
              value={news1.description}
              onChange={(e) => handleNewsChange(1, 'description', e.target.value)}
              placeholder="Descripción detallada de la noticia"
              style={styles.textarea}
              rows="4"
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Fecha</label>
            <input
              type="date"
              value={news1.date}
              onChange={(e) => handleNewsChange(1, 'date', e.target.value)}
              style={styles.input}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Seleccionar Audio MP3</label>
            
            <div style={styles.audioSelector}>
              <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Audios disponibles:</p>
              <div style={styles.audioList}>
                {availableAudios.map(audio => (
                  <button
                    key={audio}
                    onClick={() => handleAudioSelect(1, audio)}
                    style={{
                      ...styles.audioButton,
                      background: news1.audioFileName === audio ? '#4299e1' : '#e2e8f0',
                      color: news1.audioFileName === audio ? 'white' : '#4a5568'
                    }}
                  >
                    {audio}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadAudio(audio);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#718096',
                        cursor: 'pointer',
                        marginLeft: '8px'
                      }}
                    >
                      ⬇️
                    </button>
                  </button>
                ))}
              </div>
            </div>
            
            <div style={{ marginTop: '15px' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>O subir nuevo archivo:</p>
              <input
                type="file"
                accept=".mp3,audio/mpeg"
                onChange={(e) => handleAudioUpload(1, e.target.files[0])}
                style={styles.fileInput}
              />
              <small style={styles.helpText}>
                Tamaño máximo: 5MB | Se guardará localmente
              </small>
            </div>
            
            {audioPreview.news1 && (
              <div style={styles.audioPreview}>
                <p style={styles.previewTitle}>Vista previa:</p>
                <button 
                  onClick={() => playPreview(audioPreview.news1)}
                  style={styles.playButton}
                >
                  ▶️ Reproducir audio
                </button>
                <small style={styles.audioSize}>
                  {news1.audioFileName || 'Audio seleccionado'}
                </small>
              </div>
            )}
          </div>
        </div>
        
        {/* Noticia 2 */}
        <div style={styles.newsCard}>
          <h3 style={styles.newsTitle}>📢 Noticia 2</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Título *</label>
            <input
              type="text"
              value={news2.title}
              onChange={(e) => handleNewsChange(2, 'title', e.target.value)}
              placeholder="Título de la noticia"
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Descripción *</label>
            <textarea
              value={news2.description}
              onChange={(e) => handleNewsChange(2, 'description', e.target.value)}
              placeholder="Descripción detallada de la noticia"
              style={styles.textarea}
              rows="4"
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Fecha</label>
            <input
              type="date"
              value={news2.date}
              onChange={(e) => handleNewsChange(2, 'date', e.target.value)}
              style={styles.input}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Seleccionar Audio MP3</label>
            
            <div style={styles.audioSelector}>
              <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Audios disponibles:</p>
              <div style={styles.audioList}>
                {availableAudios.map(audio => (
                  <button
                    key={audio}
                    onClick={() => handleAudioSelect(2, audio)}
                    style={{
                      ...styles.audioButton,
                      background: news2.audioFileName === audio ? '#4299e1' : '#e2e8f0',
                      color: news2.audioFileName === audio ? 'white' : '#4a5568'
                    }}
                  >
                    {audio}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadAudio(audio);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#718096',
                        cursor: 'pointer',
                        marginLeft: '8px'
                      }}
                    >
                      ⬇️
                    </button>
                  </button>
                ))}
              </div>
            </div>
            
            <div style={{ marginTop: '15px' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>O subir nuevo archivo:</p>
              <input
                type="file"
                accept=".mp3,audio/mpeg"
                onChange={(e) => handleAudioUpload(2, e.target.files[0])}
                style={styles.fileInput}
              />
              <small style={styles.helpText}>
                Tamaño máximo: 5MB | Se guardará localmente
              </small>
            </div>
            
            {audioPreview.news2 && (
              <div style={styles.audioPreview}>
                <p style={styles.previewTitle}>Vista previa:</p>
                <button 
                  onClick={() => playPreview(audioPreview.news2)}
                  style={styles.playButton}
                >
                  ▶️ Reproducir audio
                </button>
                <small style={styles.audioSize}>
                  {news2.audioFileName || 'Audio seleccionado'}
                </small>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div style={styles.actions}>
        <button 
          onClick={saveNews} 
          style={styles.saveButton}
          disabled={loading}
        >
          {loading ? 'Guardando...' : '💾 Guardar Noticias'}
        </button>
        
        <button 
          onClick={resetForm} 
          style={styles.resetButton}
        >
          🔄 Restablecer
        </button>
        
        <button 
          onClick={clearOldNews} 
          style={styles.clearButton}
        >
          🧹 Limpiar caché
        </button>
      </div>
      
      <div style={styles.infoBox}>
        <h4 style={styles.infoTitle}>ℹ️ Instrucciones Importantes</h4>
        <ul style={styles.infoList}>
          <li><strong>Opción 1:</strong> Selecciona un audio de la lista de audios disponibles</li>
          <li><strong>Opción 2:</strong> Sube un nuevo archivo MP3 (se guardará en tu navegador)</li>
          <li>Los audios se guardan en el localStorage de cada administrador</li>
          <li>Para compartir audios con todos los usuarios, debes subirlos manualmente al servidor</li>
          <li>Ubicación de audios en el servidor: <code>/public/audio/</code></li>
          <li>Nombres de archivo sugeridos: <code>noticia1.mp3</code> y <code>noticia2.mp3</code></li>
        </ul>
        
        <div style={{ marginTop: '15px', padding: '10px', background: '#fff5f5', borderRadius: '5px' }}>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#c53030' }}>
            <strong>⚠️ Para que todos los usuarios escuchen los mismos audios:</strong>
          </p>
          <ol style={{ margin: '5px 0 0 15px', fontSize: '0.8rem' }}>
            <li>Sube los archivos MP3 a la carpeta <code>/public/audio/</code> de tu servidor</li>
            <li>Usa nombres consistentes (ej: noticia1.mp3, noticia2.mp3)</li>
            <li>Actualiza la lista de audios disponibles en el código si agregas nuevos</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    background: 'white',
    borderRadius: '15px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
    maxHeight: '80vh',
    overflowY: 'auto',
  },
  title: {
    color: '#2d3748',
    textAlign: 'center',
    marginBottom: '0.5rem'
  },
  subtitle: {
    color: '#718096',
    textAlign: 'center',
    marginBottom: '2rem'
  },
  message: {
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    fontWeight: '500'
  },
  newsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '2rem',
    marginBottom: '2rem'
  },
  newsCard: {
    background: '#f7fafc',
    borderRadius: '10px',
    padding: '1.5rem',
    border: '2px solid #e2e8f0'
  },
  newsTitle: {
    color: '#2d3748',
    marginTop: 0,
    marginBottom: '1.5rem',
    borderBottom: '2px solid #4299e1',
    paddingBottom: '0.5rem'
  },
  formGroup: {
    marginBottom: '1.2rem'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#4a5568',
    fontWeight: '600',
    fontSize: '0.9rem'
  },
  input: {
    width: '100%',
    padding: '0.8rem',
    border: '2px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '1rem',
    transition: 'all 0.3s ease'
  },
  textarea: {
    width: '100%',
    padding: '0.8rem',
    border: '2px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    resize: 'vertical',
    minHeight: '100px'
  },
  audioSelector: {
    marginBottom: '1rem'
  },
  audioList: {
    maxHeight: '150px',
    overflowY: 'auto',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    padding: '8px'
  },
  audioButton: {
    width: '100%',
    textAlign: 'left',
    padding: '8px',
    marginBottom: '5px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  fileInput: {
    width: '100%',
    padding: '0.5rem',
    border: '2px dashed #cbd5e0',
    borderRadius: '6px',
    background: 'white'
  },
  helpText: {
    color: '#718096',
    fontSize: '0.8rem',
    marginTop: '0.3rem',
    display: 'block'
  },
  audioPreview: {
    marginTop: '1rem',
    padding: '1rem',
    background: 'white',
    borderRadius: '6px',
    border: '1px solid #cbd5e0'
  },
  previewTitle: {
    margin: '0 0 0.5rem 0',
    color: '#4a5568',
    fontSize: '0.9rem',
    fontWeight: '600'
  },
  playButton: {
    background: '#4299e1',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    marginRight: '1rem'
  },
  audioSize: {
    color: '#718096',
    fontSize: '0.8rem'
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    marginBottom: '2rem'
  },
  saveButton: {
    background: '#38a169',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    fontWeight: '600',
    minWidth: '200px'
  },
  resetButton: {
    background: '#e2e8f0',
    color: '#4a5568',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    fontWeight: '600'
  },
  clearButton: {
    background: '#ed8936',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    fontWeight: '600'
  },
  infoBox: {
    background: '#f0fff4',
    borderRadius: '8px',
    padding: '1.5rem',
    border: '2px solid #c6f6d5'
  },
  infoTitle: {
    color: '#22543d',
    marginTop: 0,
    marginBottom: '1rem'
  },
  infoList: {
    margin: 0,
    paddingLeft: '1.5rem',
    color: '#4a5568',
    fontSize: '0.9rem'
  }
};

export default NewsAdmin;