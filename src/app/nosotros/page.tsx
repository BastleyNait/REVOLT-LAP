import type { Metadata } from "next";
import type React from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { absoluteUrl, breadcrumbJsonLd } from "@/lib/seo/structured-data";
import { buttonClasses } from "@/components/ui/Button";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd } from "@/components/seo/JsonLd";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import Image from "next/image";
import { BatteryFull, Briefcase, Camera, Cpu, Eye, HardDrive, Keyboard, Leaf, MemoryStick, Monitor, Usb, Volume2, Wallet, Wifi, type LucideIcon } from "lucide-react";
import { Reveal, Scene } from "@/components/fx/Scene";
import { getProducts } from "@/lib/repositories/products";
import { getPublicReviews } from "@/lib/repositories/reviews";
import { DELIVERED_TOTAL } from "@/lib/config/shipments";
import { availability } from "@/lib/types/product";
import "@/components/about/about.css";

// Regenerated on demand when the inventory or reviews change; daily safety net.
export const revalidate = 86400;

const { about, promise, business } = siteConfig;

export const metadata: Metadata = {
  title: about.metaTitle,
  description: about.metaDescription,
  alternates: { canonical: "/nosotros" },
  openGraph: {
    type: "website",
    locale: siteConfig.ogLocale,
    siteName: siteConfig.name,
    url: "/nosotros",
    title: `${about.metaTitle} | ${siteConfig.name}`,
    description: about.metaDescription,
  },
};

/** What the diagnosis covers (same list as about.process[1]). */
const checks: { label: string; icon: LucideIcon }[] = [
  { label: "Procesador", icon: Cpu },
  { label: "Memoria", icon: MemoryStick },
  { label: "Almacenamiento", icon: HardDrive },
  { label: "Batería", icon: BatteryFull },
  { label: "Pantalla", icon: Monitor },
  { label: "Teclado", icon: Keyboard },
  { label: "Puertos", icon: Usb },
  { label: "Cámara", icon: Camera },
  { label: "Audio", icon: Volume2 },
  { label: "Conectividad", icon: Wifi },
];

const reasonIcons: LucideIcon[] = [Wallet, Briefcase, Eye, Leaf];

type Mark = "yes" | "no" | "meh";
/** Didactic comparison: what you know about the laptop in each case. */
const compare: { title: string; sub: string; best?: boolean; rows: { mark: Mark; label: string; value: string }[] }[] = [
  {
    title: "Usada sin revisar",
    sub: "Por ejemplo, de un desconocido",
    rows: [
      { mark: "no", label: "¿Funciona todo?", value: "No lo sabes" },
      { mark: "no", label: "Limpieza interna", value: "No lo sabes" },
      { mark: "meh", label: "Fotos del equipo", value: "Depende del vendedor" },
      { mark: "no", label: "Garantía", value: "Normalmente no" },
      { mark: "yes", label: "Precio", value: "Bajo" },
    ],
  },
  {
    title: "Reacondicionada",
    sub: "Revisada por técnicos",
    best: true,
    rows: [
      { mark: "yes", label: "¿Funciona todo?", value: "Sí, salvo que se indique" },
      { mark: "yes", label: "Limpieza interna", value: "Sí, con mantenimiento" },
      { mark: "yes", label: "Fotos del equipo", value: "Del equipo exacto" },
      { mark: "yes", label: "Garantía", value: `${siteConfig.warranty.months} meses` },
      { mark: "yes", label: "Precio", value: "Mucho menos que una nueva" },
    ],
  },
  {
    title: "Nueva",
    sub: "De tienda",
    rows: [
      { mark: "yes", label: "¿Funciona todo?", value: "Sí" },
      { mark: "yes", label: "Limpieza interna", value: "De fábrica" },
      { mark: "meh", label: "Fotos del equipo", value: "Foto de catálogo" },
      { mark: "yes", label: "Garantía", value: "Sí" },
      { mark: "no", label: "Precio", value: "El más alto" },
    ],
  },
];

const conditionGuide = [
  {
    label: "Excelente estado",
    body: "Marcas de uso mínimas o nulas. Por fuera se ve prácticamente como nueva.",
  },
  {
    label: "Buen estado",
    body: "Puede tener marcas leves en la carcasa o la tapa que no afectan en nada el funcionamiento.",
  },
  {
    label: "Detalle indicado",
    body: "Si algún componente no está al 100 % (por ejemplo, la batería), lo verás escrito en la descripción antes de comprar.",
  },
];

export default async function AboutPage() {
  const [products, reviews] = await Promise.all([
    getProducts().catch(() => []),
    getPublicReviews(50).catch(() => ({ count: 0, average: 0, items: [] })),
  ]);
  // Real photos (not flyers) for the moving columns, laptops for sale first.
  const ordered = [...products].sort((a, b) => Number(availability(a) === "sold-out") - Number(availability(b) === "sold-out"));
  const reals = ordered.map((p) => p.images.filter((src, i) => i > 0 && !/flyer/i.test(src)));
  const photos = [...reals.map((r) => r[0]), ...reals.map((r) => r[1])].filter(Boolean).slice(0, 12);
  const columns = photos.length >= 6 ? [0, 1, 2].map((c) => photos.filter((_, i) => i % 3 === c)) : [];

  return (
    <main className="relative flex-1 overflow-x-clip">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: about.metaTitle,
            description: about.metaDescription,
            url: absoluteUrl("/nosotros"),
            inLanguage: siteConfig.locale,
            about: { "@id": `${siteConfig.url}/#tienda` },
          },
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: about.title, path: "/nosotros" },
          ]),
        ]}
      />

      <div className="mx-auto max-w-[75rem] wide:max-w-[min(92vw,120rem)] space-y-24 px-4 pb-20 pt-12 md:space-y-28 md:px-8 md:pb-28 md:pt-20">
        <Scene mode="exit" className="ab-hero" label={about.title}>
          <div className="ab-hero__copy">
            <p className="ab-eyebrow">
              {about.title} · Tienda online en {business.city}
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-tight md:text-6xl wide:text-[5rem]">
              Laptops reacondicionadas <span className="ab-grad">profesionalmente</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-surface-variant md:text-xl wide:max-w-[44rem] wide:text-[1.35rem]">{about.intro}</p>
            <ul className="ab-stats">
              <li>
                <b>{DELIVERED_TOTAL}+</b>
                <span>laptops entregadas</span>
              </li>
              {reviews.count ? (
                <li>
                  <b>{reviews.average.toFixed(1)} ★</b>
                  <span>en {reviews.count} opiniones</span>
                </li>
              ) : null}
              <li>
                <b>{siteConfig.warranty.months} meses</b>
                <span>de garantía</span>
              </li>
            </ul>
          </div>

          {columns.length ? (
            <div aria-hidden className="relative">
              <div className="ab-cols">
                {columns.map((column, c) => (
                  <div key={c} className="ab-col">
                    {column.map((src) => (
                      <span key={src} className="ab-col__img">
                        <Image src={src} alt="" fill sizes="(min-width: 1024px) 15vw, 30vw" className="object-cover" />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <span className="ab-badge">
                <Icon name="check-plain" strokeWidth={3} /> Fotos reales de nuestros equipos
              </span>
            </div>
          ) : null}
        </Scene>

        <section aria-labelledby="promesa" className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="ab-eyebrow">Nuestra regla de oro</p>
            <h2 id="promesa" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
              Todo funcional, <span className="ab-grad">salvo que se indique lo contrario</span>
            </h2>
          </div>
          <Reveal as="ul" className="ab-checks">
            {checks.map((check, i) => (
              <li key={check.label} className="ab-check rv-i" style={{ "--k": i } as React.CSSProperties}>
                <check.icon aria-hidden className="ab-check__icon" strokeWidth={1.6} />
                <b>{check.label}</b>
                <span aria-hidden className="ab-check__ok">✓</span>
              </li>
            ))}
          </Reveal>
          <div className="ab-promise">
            <span aria-hidden className="ab-promise__mark">“</span>
            <blockquote className="ab-promise__quote relative max-w-4xl">{promise.body}</blockquote>
            <p className="relative mt-5 max-w-3xl leading-relaxed text-on-surface-variant">
              Es nuestra regla de oro: <strong className="text-on-background">si no se dice lo contrario en la ficha, todo funciona</strong>:
              pantalla, teclado, touchpad, batería, puertos, cámara, audio, Wi-Fi y Bluetooth. Y si un detalle no está perfecto, lo
              escribimos en la descripción y te lo mostramos en fotos antes de que compres.
            </p>
          </div>
        </section>

        <section aria-labelledby="proceso" className="space-y-10">
          <SectionHeading id="proceso" title="Qué hacemos con cada laptop" subtitle="Ningún equipo se publica sin pasar por estas cuatro etapas." />
          <Scene mode="pass" className="ab-time">
            <span aria-hidden className="ab-time__line">
              <span />
            </span>
            <ol>
              {about.process.map((step, index) => (
                <li key={step.title} className="ab-stage" style={{ "--k": index } as React.CSSProperties}>
                  <span aria-hidden className="ab-stage__node">
                    <span>0{index + 1}</span>
                  </span>
                  <div className="ab-stage__card">
                    <h3 className="text-xl font-bold">{step.title}</h3>
                    <p className="mt-2 leading-relaxed text-on-surface-variant">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Scene>
        </section>

        <section aria-labelledby="comparar" className="space-y-10">
          <SectionHeading
            id="comparar"
            title="Usada, reacondicionada o nueva"
            subtitle="La diferencia no es solo el precio: es cuánto sabes del equipo antes de pagar."
          />
          <Reveal className="ab-compare">
            {compare.map((option, i) => (
              <div key={option.title} className={`ab-opt rv-i${option.best ? " ab-opt--best" : ""}`} style={{ "--k": i * 2 } as React.CSSProperties}>
                <h3>{option.title}</h3>
                <p className="ab-opt__sub">{option.sub}</p>
                <ul>
                  {option.rows.map((row) => (
                    <li key={row.label}>
                      <span aria-hidden className={`ab-mark ab-mark--${row.mark}`}>{row.mark === "yes" ? "✓" : row.mark === "no" ? "✕" : "~"}</span>
                      <span>
                        <small>{row.label}</small>
                        {row.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        </section>

        <section aria-labelledby="estado" className="space-y-8">
          <div className="max-w-3xl space-y-5">
            <h2 id="estado" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
              ¿Qué significa «reacondicionada»?
            </h2>
            <p className="text-lg leading-relaxed text-on-surface-variant">
              Es un equipo de segunda mano —casi siempre de uso corporativo— que fue revisado, limpiado y probado por técnicos. No es lo
              mismo que una laptop «usada» sin revisar: pasa por un proceso que asegura que funcione como debe.
            </p>
            <p className="text-lg leading-relaxed text-on-surface-variant">
              El estado que ves en cada ficha describe su <strong className="text-on-background">aspecto físico</strong>, no su
              funcionamiento: todas funcionan correctamente.
            </p>
          </div>
          <Reveal as="ul" className="ab-scale">
            {conditionGuide.map((item, i) => (
              <li key={item.label} className="ab-cond rv-i" style={{ "--k": i } as React.CSSProperties}>
                <span aria-hidden className="ab-lid">
                  {i === 1 ? (
                    <>
                      <i style={{ left: "18%", top: "30%", width: "16%", height: "2px", transform: "rotate(-12deg)" }} />
                      <i style={{ left: "58%", top: "62%", width: "10%", height: "2px", transform: "rotate(18deg)" }} />
                      <i style={{ left: "40%", top: "20%", width: "5px", height: "5px", borderRadius: "50%" }} />
                    </>
                  ) : null}
                  {i === 2 ? <span className="ab-lid__tag">Detalle en la ficha</span> : null}
                </span>
                <p className="mt-4 flex items-center gap-2 font-bold">
                  <Icon name="check-plain" className="text-primary" strokeWidth={3} /> {item.label}
                </p>
                <p className="mt-1.5 leading-relaxed text-on-surface-variant">{item.body}</p>
              </li>
            ))}
          </Reveal>
        </section>

        <section aria-labelledby="por-que" className="space-y-8">
          <SectionHeading id="por-que" title="Por qué comprar reacondicionado" />
          <Reveal as="ul" className="ab-reasons">
            {about.reasons.map((reason, i) => {
              const ReasonIcon = reasonIcons[i % reasonIcons.length];
              return (
                <li key={reason.title} className="ab-reason rv-i" style={{ "--k": i } as React.CSSProperties}>
                  <ReasonIcon aria-hidden className="ab-reason__icon" strokeWidth={1.8} />
                  <h3 className="mt-4 text-xl font-bold">{reason.title}</h3>
                  <p className="mt-2 leading-relaxed text-on-surface-variant">{reason.body}</p>
                </li>
              );
            })}
          </Reveal>
        </section>

        <section
          aria-labelledby="contacto"
          className="glass flex flex-col gap-8 rounded-[2rem] p-7 md:flex-row md:items-center md:justify-between md:p-12"
        >
          <div className="max-w-2xl space-y-3">
            <h2 id="contacto" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
              100 % online, con envíos a todo el {business.countryName}
            </h2>
            <p className="text-lg leading-relaxed text-on-surface-variant">
              Escríbenos para pedir más fotos o un video del equipo, resolver dudas o coordinar tu envío. Te atendemos por WhatsApp al{" "}
              <span className="font-semibold text-on-background">{siteConfig.whatsapp.display}</span>.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3">
            <WhatsappLink
              href={generalWhatsappUrl()}
              source="nosotros"
              className={buttonClasses({ variant: "primary", size: "lg", className: "min-h-14" })}
            >
              <WhatsappIcon className="text-xl" /> Escríbenos por WhatsApp
            </WhatsappLink>
            <Link href="/#laptops" className={buttonClasses({ variant: "outline", size: "lg", className: "min-h-14" })}>
              Ver laptops <Icon name="arrow" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
