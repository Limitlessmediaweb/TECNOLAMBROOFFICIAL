import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * Logo Tecnolambro della PRIMA versione del sito (07/10/2026), unico punto del sito che lo mostra.
 * File: public/brand/tecnolambro-logo.svg, vettoriale ricostruito al pixel dal PNG originale
 * (scripts/brand/logo-prima-versione.py). Regole: niente riquadro, niente ritagli, proporzioni
 * bloccate (altezza dal contenitore, larghezza dal rapporto originale 508 : 168).
 * Il file è uno solo e viene richiamato con <use>: la riga in maiuscolo prende il colore da
 * --logo-ink (scura sui fondi chiari, bianca sui fondi scuri, vedi .brand-logo in globals.css).
 * `tone` forza il fondo quando non dipende dal tema (es. intro sempre scura).
 */
export const LOGO_SRC = "/brand/tecnolambro-logo.svg";
export const LOGO_W = 508;
export const LOGO_H = 168;

const WRAP: CSSProperties = { display: "inline-flex", alignItems: "center", flex: "none" };
const SVG: CSSProperties = { display: "block", height: "100%", width: "auto", maxWidth: "none", aspectRatio: `${LOGO_W} / ${LOGO_H}` };

export function BrandLogo({ alt, className, tone }: { alt: string; className?: string; priority?: boolean; tone?: "light" | "dark" }) {
  return (
    <span className={cn("brand-logo h-10", className)} style={WRAP} data-on={tone}>
      <svg
        viewBox={`0 0 ${LOGO_W} ${LOGO_H}`}
        width={LOGO_W}
        height={LOGO_H}
        style={SVG}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        focusable="false"
      >
        <use href={`${LOGO_SRC}#logo`} />
      </svg>
    </span>
  );
}
