"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { activeHeroClip, type HeroClip as Clip } from "@/data/hero-clip";
import { MQ } from "@/lib/motion";

/**
 * Clip in loop a tutto schermo dietro al 3D dell'hero (src/data/hero-clip.ts).
 * Nessun peso sul caricamento: il componente non scrive nulla nell'HTML del server; dopo
 * l'idratazione mostra il poster e scarica il video solo a pagina caricata e browser libero.
 * Si ferma quando l'hero esce dallo schermo. Con «riduci movimento» o risparmio dati resta il poster.
 */
const noSubscribe = () => () => {};
const isSmall = () => window.matchMedia("(max-width: 47.99rem)").matches;

export function HeroClip() {
  // valori solo del browser: sul server (e nel primo render) nessuna clip, quindi niente nell'HTML
  const clip: Clip | null = useSyncExternalStore(noSubscribe, activeHeroClip, () => null);
  const small = useSyncExternalStore(noSubscribe, isSmall, () => false);
  const ref = useRef<HTMLVideoElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = ref.current;
    const box = boxRef.current;
    if (!clip || !video || !box) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (window.matchMedia(MQ.reduce).matches || nav.connection?.saveData) return; // solo poster
    let io: IntersectionObserver | null = null;
    let idle = 0;
    const begin = () => {
      video.muted = true;
      video.src = small ? clip.mobile : clip.desktop;
      video.load();
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      });
      io.observe(box);
    };
    const later = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      idle = ric ? ric(begin, { timeout: 2500 }) : window.setTimeout(begin, 1200);
    };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    const shown = () => box.setAttribute("data-playing", "");
    video.addEventListener("playing", shown);
    return () => {
      window.removeEventListener("load", later);
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (cic) cic(idle);
      window.clearTimeout(idle);
      io?.disconnect();
      video.removeEventListener("playing", shown);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [clip, small]);

  if (!clip) return null;
  const poster = small ? clip.posterMobile : clip.poster;
  return (
    <div ref={boxRef} className="sj-clip" aria-hidden="true" style={{ backgroundImage: `url(${poster})` }}>
      <video ref={ref} muted loop playsInline preload="none" poster={poster} disablePictureInPicture disableRemotePlayback />
    </div>
  );
}
