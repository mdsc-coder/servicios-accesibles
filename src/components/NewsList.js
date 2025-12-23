import React, { useEffect, useState } from "react";
import { PHPService } from "../services/PHPService";

const NewsList = () => {
  const [news, setNews] = useState([]);

  useEffect(() => {
    PHPService.getNews(2).then(setNews);
  }, []);

  return (
    <div>
      {news.map(n => (
        <section key={n.id} aria-live="polite">
          <h2>{n.title}</h2>
          <p>{n.description}</p>

          {n.audio_url && (
            <audio
              controls
              autoPlay
              aria-label={`Audio de la noticia ${n.title}`}
            >
              <source src={n.audio_url} type="audio/mpeg" />
            </audio>
          )}
        </section>
      ))}
    </div>
  );
};

export default NewsList;
