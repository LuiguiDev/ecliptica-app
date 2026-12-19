import { useCallback, useEffect, useRef, useState } from 'react';

// Preview de 30 s de «Mudmen» (Pink Floyd, Obscured by Clouds) servido por Deezer.
// La API no envía cabeceras CORS, así que se consulta por JSONP. El enlace del
// preview viene firmado y caduca, por eso se pide al usarlo y no se guarda.
const TRACK_ID = 116914006;

let seq = 0;
function jsonp(url) {
  return new Promise((resolve, reject) => {
    const cb = `__deezer_${seq++}`;
    const script = document.createElement('script');
    const cleanup = () => {
      delete window[cb];
      script.remove();
    };
    window[cb] = data => {
      cleanup();
      resolve(data);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('Deezer no responde'));
    };
    script.src = `${url}?output=jsonp&callback=${cb}`;
    document.head.appendChild(script);
  });
}

async function fetchPreview() {
  const track = await jsonp(`https://api.deezer.com/track/${TRACK_ID}`);
  if (!track.preview) throw new Error(track.error?.message ?? 'Pista sin preview');
  return track.preview;
}

// status: 'idle' | 'loading' | 'playing' | 'paused' | 'error'
export function useAmbientMusic() {
  const audio = useRef(null);
  const preview = useRef(null);
  const [status, setStatus] = useState('idle');

  // Pide el enlace por adelantado para que el clic reproduzca sin esperar a la
  // red (Safari bloquea play() si la activación del usuario ya expiró).
  const prefetch = useCallback(() => {
    preview.current ??= fetchPreview().catch(e => {
      preview.current = null;
      throw e;
    });
    return preview.current;
  }, []);

  const toggle = useCallback(async () => {
    if (status === 'loading') return;
    const a = (audio.current ??= Object.assign(new Audio(), { loop: true, volume: 0.7 }));
    if (!a.paused) {
      a.pause();
      setStatus('paused');
      return;
    }
    setStatus('loading');
    try {
      if (!a.getAttribute('src')) a.src = await prefetch();
      await a.play();
      setStatus('playing');
    } catch (e) {
      if (e.name === 'NotAllowedError') return setStatus('paused');
      a.removeAttribute('src');
      preview.current = null;
      setStatus('error');
    }
  }, [prefetch, status]);

  useEffect(() => () => audio.current?.pause(), []);

  return { status, toggle, prefetch };
}
