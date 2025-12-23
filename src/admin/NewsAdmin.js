// src/admin/NewsAdmin.js
import React, { useEffect, useState, useRef } from "react";
import { PHPService } from "../services/PHPService";

const NewsAdmin = () => {
  const [news, setNews] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const previewRef = useRef(null);

  useEffect(() => {
    loadNews();
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    };
  }, []);

  const loadNews = async () => {
    try {
      const data = await PHPService.getNews(5);
      setNews(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setMessage("Error cargando noticias");
    }
  };

  const onFileChange = (e) => {
    const f = e.target.files[0];
    setAudioFile(f || null);
    if (f) {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = URL.createObjectURL(f);
    } else {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    }
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!title.trim() || !description.trim()) {
      setMessage("Completa título y descripción");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const resp = await PHPService.saveNews({ title: title.trim(), description: description.trim(), audioFile });
      if (resp && resp.success) {
        setMessage("✅ Noticia guardada");
        setTitle("");
        setDescription("");
        setAudioFile(null);
        if (previewRef.current) { URL.revokeObjectURL(previewRef.current); previewRef.current = null; }
        await loadNews();
        // anunciar con síntesis de voz si está disponible
        if ('speechSynthesis' in window) {
          const ut = new SpeechSynthesisUtterance("Noticia actualizada");
          ut.lang = "es-ES";
          window.speechSynthesis.speak(ut);
        }
      } else {
        setMessage("❌ Error guardando noticia");
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Error guardando noticia");
    } finally {
      setLoading(false);
      setTimeout(()=>setMessage(""), 6000);
    }
  };

  return (
    <div style={{ padding: 18, maxWidth: 900, margin: "0 auto" }}>
      <h2>📰 Panel de Noticias (Admin)</h2>

      <form onSubmit={handleSubmit} aria-label="Formulario para subir noticia">
        <div>
          <label htmlFor="title">Título</label><br />
          <input id="title" value={title} onChange={e=>setTitle(e.target.value)} required style={{width:"100%"}} />
        </div>

        <div style={{ marginTop: 10 }}>
          <label htmlFor="desc">Descripción</label><br />
          <textarea id="desc" value={description} onChange={e=>setDescription(e.target.value)} required rows={4} style={{width:"100%"}} />
        </div>

        <div style={{ marginTop: 10 }}>
          <label htmlFor="audio">Audio (mp3) opcional</label><br />
          <input id="audio" type="file" accept="audio/mpeg,audio/mp3" onChange={onFileChange} />
        </div>

        {previewRef.current && (
          <div style={{ marginTop: 8 }}>
            <p>Vista previa del audio seleccionado:</p>
            <audio controls src={previewRef.current} />
          </div>
        )}

        <div style={{ marginTop: 12 }}>
          <button type="submit" disabled={loading}>
            {loading ? "Subiendo..." : "Guardar noticia"}
          </button>
          <button type="button" onClick={() => { setTitle(""); setDescription(""); setAudioFile(null); if (previewRef.current){ URL.revokeObjectURL(previewRef.current); previewRef.current = null;} }} style={{ marginLeft: 10 }}>
            Limpiar
          </button>
        </div>
      </form>

      {message && <div style={{ marginTop: 12 }}>{message}</div>}

      <hr style={{ margin: "20px 0" }} />

      <h3>Noticias actuales</h3>
      <ul>
        {news.length === 0 && <li>No hay noticias</li>}
        {news.map(n => (
          <li key={n.id} style={{ marginBottom: 14 }}>
            <strong>{n.title}</strong>
            <div>{n.description}</div>
            {n.audio_url && (
              <div style={{ marginTop: 6 }}>
                <audio controls src={n.audio_url} preload="none" />
                <div style={{ fontSize: 12, color: "#666" }}>URL: {n.audio_url}</div>
              </div>
            )}
            <div style={{ fontSize: 12, color: "#666" }}>Última actualización: {n.updated_at}</div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NewsAdmin;
