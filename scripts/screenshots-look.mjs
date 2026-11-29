// Screenshot del look (29/11/2026): hero, header, sezioni della home, footer a 390, 1024 e 1440 px,
// più 800 px per l'header e la hero con la clip di prova (?clip=prova).
// Uso: node scripts/screenshots-look.mjs [http://localhost:3320] [cartella di uscita]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3320";
const OUT = process.argv[3] ?? join(process.cwd(), "screenshots", "look-29-11");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const shot = async ({ w, h, mobile = false, reduce = false, path = "/it", name, run }) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: reduce ? "reduce" : "no-preference" });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("tl-intro-seen", "1");
      localStorage.setItem("tl-consent", JSON.stringify({ v: 1, stats: false, at: new Date().toISOString() }));
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.querySelector("[data-cookie-banner], #cookie-banner")?.remove());
  await run(page, (n) => join(OUT, `${n}.png`));
  await ctx.close();
  console.log("ok", name);
};

for (const [w, h, mobile] of [
  [390, 844, true],
  [1024, 768, false],
  [1440, 900, false],
]) {
  await shot({
    w, h, mobile, name: `hero-${w}`,
    run: async (page, f) => {
      await page.screenshot({ path: f(`${w}-1-hero`) });
    },
  });
  await shot({
    w, h, mobile, reduce: true, name: `home-${w}`,
    run: async (page, f) => {
      const hx = page.locator(".hx");
      await hx.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      await hx.screenshot({ path: f(`${w}-2-sezioni`) });
      await page.locator("footer").screenshot({ path: f(`${w}-3-footer`) });
    },
  });
}
// header a 800 e 1100 px (menu compatto, nessuna voce a capo) e hero a 800 px
for (const w of [800, 1100]) {
  await shot({
    w, h: 800, name: `header-${w}`,
    run: async (page, f) => {
      await page.screenshot({ path: f(`${w}-hero`) });
    },
  });
}
// spazio per la clip: hero con la clip di prova
await shot({
  w: 1440, h: 900, path: "/it?clip=prova", name: "clip-prova",
  run: async (page, f) => {
    await page.waitForTimeout(4000);
    await page.screenshot({ path: f("1440-clip-prova") });
  },
});
await shot({
  w: 390, h: 844, mobile: true, path: "/it?clip=prova", name: "clip-prova-mobile",
  run: async (page, f) => {
    await page.waitForTimeout(4000);
    await page.screenshot({ path: f("390-clip-prova") });
  },
});
await browser.close();
