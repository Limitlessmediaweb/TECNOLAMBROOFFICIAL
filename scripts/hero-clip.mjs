// Prepara la clip in loop dell'hero (src/data/hero-clip.ts) a partire dal file che passa Riccardo.
// Uso: npm run hero:clip -- "C:\Users\ricca\Desktop\TECNOLAMBRO_2026\00_MATERIALE\video-sito\clip.mp4"
// Esce in public/hero: clip-1920.mp4 (desktop), clip-960.mp4 (telefono), clip-poster.webp e clip-poster-960.webp.
// Senza audio, H.264 compatibile con tutti i browser, faststart (parte prima di finire il download).
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";

const src = process.argv[2];
if (!src) {
  console.error('Uso: npm run hero:clip -- "<percorso della clip>"');
  process.exit(1);
}
const out = join(process.cwd(), "public", "hero");
const run = (args) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args], { stdio: "inherit" });
const enc = (w, crf, file) =>
  run(["-i", src, "-an", "-vf", `scale=${w}:-2:flags=lanczos,fps=25`, "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", String(crf), "-preset", "slow", "-movflags", "+faststart", "-t", "20", join(out, file)]);
enc(1920, 26, "clip-1920.mp4");
enc(960, 28, "clip-960.mp4");
run(["-i", src, "-frames:v", "1", "-vf", "scale=1920:-2", "-c:v", "libwebp", "-quality", "72", join(out, "clip-poster.webp")]);
run(["-i", src, "-frames:v", "1", "-vf", "scale=960:-2", "-c:v", "libwebp", "-quality", "70", join(out, "clip-poster-960.webp")]);
for (const f of ["clip-1920.mp4", "clip-960.mp4", "clip-poster.webp", "clip-poster-960.webp"]) console.log(f, Math.round(statSync(join(out, f)).size / 1024), "KB");
console.log("Fatto. Ora in src/data/hero-clip.ts metti: export const HERO_CLIP: HeroClip | null = HERO_CLIP_FILES;");
