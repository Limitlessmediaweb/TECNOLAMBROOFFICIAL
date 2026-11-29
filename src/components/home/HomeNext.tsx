import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight, FileUp, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import type { Locale } from "@/i18n/routing";
import { CERTIFICATIONS } from "@/data/certifications";
import { COMPANY, whatsappHref } from "@/data/site";
import { productFamilies } from "@/lib/product-families";
import { PartGlyph } from "./PartGlyph";
import { HomeReveal } from "./HomeReveal";
import { HomePart3D } from "./HomePart3D";
import "./home-next.css";

/** Massimo di card dei prodotti in home (le altre famiglie sono in /prodotti). */
const MAX_CARDS = 8;
const FORMATS = ["STEP", "IGES", "STL", "PDF", "DWG", "DXF"];

/**
 * Home dopo l'intro e il percorso «Segui il segnale», corta e con un solo obiettivo per sezione:
 * configurare un pezzo o chiedere un preventivo.
 *  a) prodotti  b) configuratore 3D  c) su misura  d) chi siamo  e) settori  f) preventivo
 * Ritmo (29/11/2026): fasce scure (data-tone="dark": header scuro con blur) alternate a due fasce
 * chiare (su misura, settori), una foto vera a tutta larghezza dopo i prodotti, composizioni diverse
 * (testo a sinistra o a destra, numeri grandi, elenco numerato). Accento caldo: il rame del metallo vero.
 */
export async function HomeNext() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("homeNext");
  const types = await getTranslations("configurator.types");
  // famiglie del catalogo con almeno una misura confermata: quelle tutte «da confermare» non vanno in evidenza
  const cards = productFamilies(locale).slice(0, MAX_CARDS);
  const stats = t.raw("about.stats") as { value: string; label: string }[];
  const sectors = t.raw("sectors.items") as { title: string; text: string }[];

  return (
    <HomeReveal>
      <div className="hx" id="dopo-il-percorso">
        {/* a) Prodotti: titolo enorme a sinistra, foto vera a destra, poi le famiglie */}
        <div className="hx-band" data-tone="dark">
          <section className="hx-section" aria-labelledby="hx-products">
            <div className="hx-split">
              <header className="hx-head" data-hx-reveal>
                <p className="hx-eyebrow">{t("products.eyebrow")}</p>
                <h2 id="hx-products" className="hx-title hx-title--xl">
                  {t("products.title")}
                </h2>
                <p className="hx-lead">{t("products.text")}</p>
              </header>
              <figure className="hx-photo hx-photo--tall" data-hx-reveal>
                <Image src="/foto-home/flessibili-dorate.webp" alt={t("products.photoAlt")} width={1200} height={1500} sizes="(min-width: 64rem) 30vw, 92vw" />
                <figcaption>{t("products.photoCap")}</figcaption>
              </figure>
            </div>
            <ul className="hx-cards" data-hx-stagger>
              {cards.map((c) => (
                <li key={c.type} data-hx-item>
                  <Link href={c.href} className="hx-card" data-track="home_family_click" data-source={c.type}>
                    <span className="hx-card-art">
                      <PartGlyph type={c.type} />
                    </span>
                    <span className="hx-card-body">
                      <span className="hx-card-name">{types(`${c.type}.name`)}</span>
                      <span className="hx-card-short">{types(`${c.type}.short`)}</span>
                      <span className="hx-card-meta">
                        <span>{c.range}</span>
                        <span aria-hidden="true">·</span>
                        <span>{t("products.sizes", { count: c.sizes.length })}</span>
                      </span>
                    </span>
                    <ArrowUpRight className="hx-card-arrow" aria-hidden="true" strokeWidth={1.5} />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="hx-more" data-hx-reveal>
              <Link href="/prodotti" className="hx-link">
                {t("products.all")}
                <ArrowRight aria-hidden="true" strokeWidth={1.75} />
              </Link>
            </p>
          </section>
        </div>

        {/* Foto vera a tutta larghezza: il reparto, con l'anno grande in rame */}
        <figure className="hx-bleed" data-tone="dark">
          <Image src="/foto-home/reparto-tecnoflex.webp" alt={t("band.alt")} width={1512} height={850} sizes="100vw" />
          <figcaption className="hx-bleed-cap">
            <span className="hx-bleed-year" aria-hidden="true">
              1987
            </span>
            <span className="hx-bleed-text">
              {t("band.caption")} · {t("band.since")}
            </span>
          </figcaption>
        </figure>

        {/* b) Configuratore 3D: il pezzo a sinistra, il testo a destra */}
        <div className="hx-band" data-tone="dark">
          <section className="hx-section hx-config hx-config--flip" aria-labelledby="hx-config">
            <div className="hx-config-copy" data-hx-reveal>
              <p className="hx-eyebrow">{t("config.eyebrow")}</p>
              <h2 id="hx-config" className="hx-title">
                {t("config.title")}
              </h2>
              <p className="hx-lead">{t("config.text")}</p>
              <Link href="/configuratore" className="sj-btn sj-btn--primary hx-btn" data-track="cta_shop_click" data-source="home_config">
                {t("config.cta")}
                <ArrowRight aria-hidden="true" strokeWidth={1.75} />
              </Link>
            </div>
            <div className="hx-config-stage" data-hx-reveal>
              <HomePart3D poster={locale === "it" ? "/home/configuratore.webp" : "/home/configurator-en.webp"} alt={t("config.imgAlt")} locale={locale} hint={t("config.hint")} />
            </div>
          </section>
        </div>

        {/* c) Su misura: fascia chiara, foto grande della flangia in ottone a sinistra */}
        <div className="hx-band hx-band--light">
          <section className="hx-section hx-custom" aria-labelledby="hx-custom">
            <div className="hx-custom-inner">
              <figure className="hx-photo hx-photo--wide" data-hx-reveal>
                <Image src="/foto-home/flangia-ottone.webp" alt={t("custom.photoAlt")} width={2000} height={1500} sizes="(min-width: 64rem) 52vw, 92vw" />
              </figure>
              <div data-hx-reveal>
                <FileUp className="hx-custom-icon" aria-hidden="true" strokeWidth={1.25} />
                <p className="hx-eyebrow">{t("custom.eyebrow")}</p>
                <h2 id="hx-custom" className="hx-title">
                  {t("custom.title")}
                </h2>
                <p className="hx-lead">{t("custom.text")}</p>
                <p className="hx-formats">
                  <span className="sr-only">{t("custom.formatsLabel")}: </span>
                  {FORMATS.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </p>
                <div className="hx-cta-row">
                  <Link href={{ pathname: "/configuratore", hash: "disegno" }} className="sj-btn sj-btn--primary hx-btn" data-track="cta_drawing_click" data-source="home_custom">
                    {t("custom.cta")}
                    <ArrowRight aria-hidden="true" strokeWidth={1.75} />
                  </Link>
                  <Link href="/su-misura" className="hx-link">
                    {t("custom.more")}
                    <ArrowRight aria-hidden="true" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* d) Chi siamo: tre numeri enormi in rame, poi foto grande del reparto */}
        <div className="hx-band" data-tone="dark">
          <section className="hx-section" aria-labelledby="hx-about">
            <header className="hx-head" data-hx-reveal>
              <p className="hx-eyebrow">{t("about.eyebrow")}</p>
              <h2 id="hx-about" className="hx-title">
                {t("about.title")}
              </h2>
              <p className="hx-lead">{t("about.text")}</p>
            </header>
            <dl className="hx-stats" data-hx-stagger>
              {stats.map((s) => (
                <div key={s.label} data-hx-item>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            <div className="hx-iso" data-hx-reveal>
              {CERTIFICATIONS.map((c) => (
                <Link key={c.id} href={{ pathname: "/azienda", hash: "qualita" }} className="sj-iso-badge">
                  <ShieldCheck aria-hidden="true" strokeWidth={1.75} />
                  {c.standard}
                </Link>
              ))}
              <Link href="/azienda" className="hx-link">
                {t("about.more")}
                <ArrowRight aria-hidden="true" strokeWidth={1.75} />
              </Link>
            </div>
            <div className="hx-photos" data-hx-stagger>
              <figure className="hx-photo hx-photo--lead" data-hx-item>
                <Image src="/foto-home/reparto-largo.webp" alt={t("about.photos.workshopAlt")} width={1200} height={1500} sizes="(min-width: 48rem) 40vw, 92vw" />
                <figcaption>{t("about.photos.workshop")}</figcaption>
              </figure>
              <div data-hx-item>
                <PhotoSlot id="cnc" alt={t("about.photos.cncAlt")} caption={t("about.photos.cnc")} sizes="(min-width: 64rem) 30vw, 92vw" />
              </div>
              <div data-hx-item>
                <PhotoSlot id="collaudo" alt={t("about.photos.testAlt")} caption={t("about.photos.test")} sizes="(min-width: 64rem) 30vw, 92vw" />
              </div>
            </div>
          </section>
        </div>

        {/* e) Settori: fascia chiara, elenco numerato */}
        <div className="hx-band hx-band--light">
          <section className="hx-section hx-sectors-wrap" aria-labelledby="hx-sectors">
            <header className="hx-head" data-hx-reveal>
              <p className="hx-eyebrow">{t("sectors.eyebrow")}</p>
              <h2 id="hx-sectors" className="hx-title hx-title--xl">
                {t("sectors.title")}
              </h2>
            </header>
            <ul className="hx-sectors" data-hx-stagger>
              {sectors.map((s, i) => (
                <li key={s.title} data-hx-item>
                  <span className="hx-sector-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="hx-sector-name">{s.title}</span>
                  <span className="hx-sector-text">{s.text}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* f) Preventivo */}
        <div className="hx-band" data-tone="dark">
          <section className="hx-section hx-cta" aria-labelledby="hx-cta">
            <div className="hx-cta-inner" data-hx-reveal>
              <p className="hx-eyebrow">{t("cta.eyebrow")}</p>
              <h2 id="hx-cta" className="hx-title hx-title--xl">
                {t("cta.title")}
              </h2>
              <p className="hx-lead">{t("cta.text")}</p>
              <div className="hx-cta-row">
                <Link href={{ pathname: "/contatti", hash: "preventivo" }} className="sj-btn sj-btn--primary hx-btn" data-track="cta_quote_click" data-source="home_final">
                  {t("cta.quote")}
                  <ArrowRight aria-hidden="true" strokeWidth={1.75} />
                </Link>
                <Link href="/contatti" className="hx-link">
                  {t("cta.contacts")}
                  <ArrowRight aria-hidden="true" strokeWidth={1.75} />
                </Link>
              </div>
              <dl className="hx-contacts">
                <div>
                  <dt>
                    <Phone aria-hidden="true" strokeWidth={1.5} />
                    {t("cta.phone")}
                  </dt>
                  <dd>
                    <a href={COMPANY.phoneHref} data-track="contact_phone_click" data-source="home_final">
                      {COMPANY.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>
                    <MessageCircle aria-hidden="true" strokeWidth={1.5} />
                    WhatsApp
                  </dt>
                  <dd>
                    <a href={whatsappHref(locale)} target="_blank" rel="noopener" data-track="contact_whatsapp_click" data-source="home_final">
                      {COMPANY.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>
                    <Mail aria-hidden="true" strokeWidth={1.5} />
                    {t("cta.email")}
                  </dt>
                  <dd>
                    <a href={`mailto:${COMPANY.email}`} data-track="contact_email_click" data-source="home_final">
                      {COMPANY.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </div>
    </HomeReveal>
  );
}
