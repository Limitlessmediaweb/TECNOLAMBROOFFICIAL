/**
 * Clip cinematografica in loop dietro al 3D dell'hero (a tutto schermo).
 * Oggi è vuota: la hero resta testo + 3D e la pagina non carica nessun video.
 *
 * Quando Riccardo passa la clip (TECNOLAMBRO_2026\00_MATERIALE\video-sito):
 *   1. preparare i file con  npm run hero:clip -- "<percorso della clip>"
 *      (escono public/hero/clip-1920.mp4, clip-960.mp4, clip-poster.webp, clip-poster-960.webp)
 *   2. mettere qui sotto HERO_CLIP = HERO_CLIP_FILES.
 * Prova senza clip vera: aggiungere ?clip=prova all'indirizzo della home (usa il video del reparto).
 *
 * Regole: muted, loop, playsinline, nessun audio; parte solo dopo il caricamento della pagina e
 * quando il browser è libero; telefono = file leggero; «riduci movimento» o risparmio dati = solo poster.
 */
export type HeroClip = {
  /** desktop e tablet: 1920 px, H.264, ~4-6 MB */
  desktop: string;
  /** telefono (larghezza < 768 px): 960 px, ~1,5 MB */
  mobile: string;
  /** primo fotogramma, mostrato subito e al posto del video quando non parte */
  poster: string;
  posterMobile: string;
};

export const HERO_CLIP_FILES: HeroClip = {
  desktop: "/hero/clip-1920.mp4",
  mobile: "/hero/clip-960.mp4",
  poster: "/hero/clip-poster.webp",
  posterMobile: "/hero/clip-poster-960.webp",
};

/** Solo per provare lo spazio: il video del reparto già nel sito */
export const HERO_CLIP_PROVA: HeroClip = {
  desktop: "/hero/flessibile-mano.mp4",
  mobile: "/hero/flessibile-mano.mp4",
  poster: "/hero/flessibile-mano.webp",
  posterMobile: "/hero/flessibile-mano.webp",
};

export const HERO_CLIP: HeroClip | null = null;

/** Clip da usare in questa pagina (solo nel browser): quella vera o, con ?clip=prova, quella di prova */
export function activeHeroClip(): HeroClip | null {
  if (typeof window === "undefined") return null;
  try {
    if (new URLSearchParams(window.location.search).get("clip") === "prova") return HERO_CLIP_PROVA;
  } catch {
    // indirizzo non leggibile: vale la configurazione
  }
  return HERO_CLIP;
}
