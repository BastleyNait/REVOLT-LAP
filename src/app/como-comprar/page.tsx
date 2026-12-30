import type { Metadata } from "next";
import Link from "next/link";
import { AGENCY_PHOTO, BOX_PHOTO } from "@/lib/config/shipments";
import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/structured-data";
import { buttonClasses } from "@/components/ui/Button";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/seo/JsonLd";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { PurchaseGuarantees } from "@/components/home/HowToBuy";
import { PurchaseJourney, type JourneyProduct } from "@/components/purchase/PurchaseJourney";
import { getProducts } from "@/lib/repositories/products";
import { availability, type Product } from "@/lib/types/product";
import { formatPrice } from "@/lib/utils/format";
import "@/components/purchase/purchase.css";

// Regenerated on demand when the inventory changes (admin saves revalidate the
// whole layout); this is only a daily safety net.
export const revalidate = 86400;

const page = siteConfig.home.purchasePage;
/** Payment and shipping questions (the first ones of the home FAQ). */
const faq = siteConfig.home.faq.slice(0, 6);

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  alternates: { canonical: page.path },
  openGraph: {
    type: "website",
    locale: siteConfig.ogLocale,
    siteName: siteConfig.name,
    url: page.path,
    title: `${page.metaTitle} | ${siteConfig.name}`,
    description: page.metaDescription,
  },
};

/**
 * The full purchase procedure for buyers outside Arequipa, with the deposit
 * amount and deadlines. Built to be sent as a link on WhatsApp
 * (revolt-laptops.com/como-comprar); the home and product pages only describe
 * the steps, without amounts.
 */
/** A laptop in stock, priced in soles, for the example chat (real photos, not the flyer). */
function exampleProduct(products: Product[]): JourneyProduct | null {
  const product = products.find((p) => availability(p) === "in-stock" && p.currency !== "USD" && p.images.length > 2);
  if (!product) return null;
  const real = product.images.filter((src, i) => i > 0 && !/flyer/i.test(src));
  return {
    name: product.name,
    photo: real[0] ?? product.images[0],
    thumbs: real.length > 3 ? real.slice(1, 4) : real.slice(0, 3),
    price: formatPrice(product.price, product.currency),
    priceValue: product.price,
  };
}

export default async function PurchasePage() {
  const products = await getProducts().catch(() => []);
  const example = exampleProduct(products);
  const { depositPen, balanceHours, methods } = siteConfig.payment;
  const deposit = formatPrice(depositPen);
  const balance = example ? formatPrice(example.priceValue - depositPen) : null;
  const carrier = siteConfig.shipping.carrier;

  return (
    <main className="relative flex-1 overflow-x-clip">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: page.metaTitle,
            description: page.metaDescription,
            url: absoluteUrl(page.path),
            inLanguage: siteConfig.locale,
            about: { "@id": `${siteConfig.url}/#tienda` },
          },
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Cómo comprar", path: page.path },
          ]),
          faqJsonLd(faq),
        ]}
      />

      <div className="mx-auto max-w-[75rem] wide:max-w-[min(92vw,120rem)] space-y-16 px-4 pb-20 pt-12 md:space-y-20 md:px-8 md:pb-28 md:pt-20">
        <header className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="pj-eyebrow">Envíos a todo el {siteConfig.business.countryName} por {carrier}</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-tight md:text-6xl wide:text-[5rem]">
              Cómo comprar si <span className="pj-grad">no estás en Arequipa</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-surface-variant md:text-xl wide:max-w-[44rem] wide:text-[1.4rem]">{page.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#paso-a-paso" className={buttonClasses({ variant: "primary", size: "lg", className: "min-h-14" })}>
                Ver el paso a paso <Icon name="arrow" />
              </a>
              <WhatsappLink
                href={generalWhatsappUrl()}
                source="como_comprar_hero"
                className="inline-flex min-h-14 items-center gap-2 rounded-full bg-white/[0.07] px-7 text-sm font-bold text-white transition-[background-color] duration-150 hover:bg-white/10"
              >
                <WhatsappIcon className="text-lg" /> Escríbenos
              </WhatsappLink>
            </div>
          </div>

          <div className="pc-card" aria-label="Tu compra en números">
            <p className="pc-card__label">Para separar tu laptop</p>
            <p className="pc-big">
              <b>{deposit}</b>
              <span>de adelanto. No es un pago extra: se descuenta del precio.</span>
            </p>
            <div aria-hidden className="pc-bar">
              <span className="pc-bar__dep">Adelanto</span>
              <span className="pc-bar__rest">Saldo: cuando ya viste tu laptop embalada</span>
            </div>
            <p className="pc-bar__note">El saldo lo pagas con la guía de envío a tu nombre en la mano.</p>
            <ul className="pc-facts">
              <li>
                <b>{balanceHours} h</b>
                <span>para pagar el saldo desde la guía</span>
              </li>
              <li>
                <b>{siteConfig.warranty.months} meses</b>
                <span>de garantía</span>
              </li>
              <li>
                <b>Boleta</b>
                <span>electrónica al completar el pago</span>
              </li>
            </ul>
          </div>
        </header>

        <PurchaseJourney
          steps={siteConfig.home.steps}
          product={example}
          deposit={deposit}
          balance={balance}
          balanceHours={balanceHours}
          methods={methods}
          carrier={carrier}
          boxPhoto={BOX_PHOTO}
          agencyPhoto={AGENCY_PHOTO}
        />

        <section aria-labelledby="detalles" className="space-y-6">
          <h2 id="detalles" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
            Montos y plazos, <span className="pj-grad">claros</span>
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {page.details.map((item, i) => (
              <li key={item.title} className="pc-detail">
                <span aria-hidden className="pc-detail__bg">0{i + 1}</span>
                <span className="pc-detail__icon">
                  <Icon name={item.icon} />
                </span>
                <p className="mt-4 text-lg font-bold">{item.title}</p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-on-surface-variant">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="garantias" className="space-y-6">
          <h2 id="garantias" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
            Lo que te garantizamos
          </h2>
          <PurchaseGuarantees />
        </section>

        <section aria-labelledby="dudas" className="space-y-6">
          <h2 id="dudas" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
            Dudas frecuentes
          </h2>
          <div className="space-y-3">
            {faq.map((item) => (
              <details key={item.question} className="glass group rounded-2xl">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-[1.05rem] font-semibold [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <Icon
                    name="chevron-down"
                    className="shrink-0 text-xl text-primary transition-transform duration-200 ease-out-strong group-open:rotate-180"
                  />
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-on-surface-variant">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="empezar"
          className="glass flex flex-col gap-8 rounded-[2rem] p-7 md:flex-row md:items-center md:justify-between md:p-12"
        >
          <div className="max-w-2xl space-y-3">
            <h2 id="empezar" className="text-3xl font-extrabold leading-[1.1] md:text-[2.6rem]">
              ¿Listo para elegir tu laptop?
            </h2>
            <p className="text-lg leading-relaxed text-on-surface-variant">
              Escríbenos por WhatsApp al{" "}
              <span className="font-semibold text-on-background">{siteConfig.whatsapp.display}</span> y te ayudamos a elegir.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3">
            <WhatsappLink
              href={generalWhatsappUrl()}
              source="como_comprar_pagina"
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
