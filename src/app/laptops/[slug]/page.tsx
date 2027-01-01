import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { getPublicReviews } from "@/lib/repositories/reviews";
import { ReviewCards, ReviewsSummary } from "@/components/reviews/ReviewsSection";
import { Stars } from "@/components/reviews/Stars";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { findMovedSlug, getAllSlugs, getProductBySlug, getRelatedProducts } from "@/lib/repositories/products";
import { siteConfig } from "@/lib/config/site";
import { discountPercent, formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { conditionLabel, localizeLabel, withCapacityUnit } from "@/lib/utils/localize";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  productJsonLd,
  productPath,
  productSummary,
} from "@/lib/seo/structured-data";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductCard } from "@/components/product/ProductCard";
import { StockStatus } from "@/components/product/StockStatus";
import { isInTransit } from "@/lib/types/product";
import { dedicatedGpu } from "@/lib/utils/gpu";
import { WhatsappOrderButton } from "@/components/product/WhatsappButton";
import {
  ReservationBarPrice,
  ReservationCheck,
  ReservationPrice,
  ReservationProvider,
  ReservationToast,
} from "@/components/product/ReservationOffer";
import { RichText } from "@/components/ui/RichText";
import { formatProductDescription } from "@/lib/rich-text/product-description";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/seo/JsonLd";
import { isAllowedImageHost } from "@/lib/config/image-hosts";
import { getUsdRate } from "@/lib/services/exchange-rate";
import { getCouponPen, getGiftLeft, getGiftPromo } from "@/lib/repositories/settings";
import { giftLeftLabel } from "@/lib/promo-gift";
import { GiftNotice } from "@/components/promo/GiftNotice";
import { SideTabStack } from "@/components/promo/SideTabStack";
import { landingBySlug, landingPath } from "@/lib/seo/landings";
import { seoTagline, seoTitleOf } from "@/lib/seo/product-titles";

// Regenerated on demand when something changes (admin saves, new reviews: see
// revalidatePath calls); this is only a daily safety net. A 60 s window made
// every visited page rewrite its cache every minute (Vercel "ISR Writes").
export const revalidate = 86400;

type PageParams = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const slugs = await getAllSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

/** Width of the link-preview image: a size the optimizer allows, light enough for WhatsApp. */
const OG_IMAGE_WIDTH = 1080;

/** Absolute URL of a product photo resized to OG_IMAGE_WIDTH by /api/img, as JPEG (safest for WhatsApp/Facebook previews). */
function ogImageUrl(src: string): string {
  // Hosts the optimizer doesn't accept are linked as they are.
  if (!isAllowedImageHost(src)) return absoluteUrl(src);
  return absoluteUrl(`/api/img?u=${encodeURIComponent(src)}&w=${OG_IMAGE_WIDTH}&f=jpg`);
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Laptop no encontrada", robots: { index: false, follow: true } };

  const path = productPath(product.slug);
  const title = `${seoTitleOf(product)} · ${formatPrice(product.price, product.currency)}`;
  const description = productSummary(product);
  // Link previews (WhatsApp, Messenger, Facebook…) use ONE image: the cover
  // (first photo), resized by the site's image optimizer. Original phone
  // photos weigh 1–3 MB and those apps skip images that heavy, so with
  // several og:image tags they ended up showing a later, lighter photo.
  const cover = product.images[0];
  const images = cover
    ? [{ url: ogImageUrl(cover), width: OG_IMAGE_WIDTH, alt: `${product.name} reacondicionada` }]
    : [];

  return {
    title,
    description,
    alternates: { canonical: path },
    robots: product.isActive ? undefined : { index: false, follow: true },
    openGraph: {
      type: "website",
      locale: siteConfig.ogLocale,
      siteName: siteConfig.name,
      url: path,
      title: `${title} | ${siteConfig.name}`,
      description,
      ...(images.length ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteConfig.name}`,
      description,
      ...(images.length ? { images: images.map((image) => image.url) } : {}),
    },
  };
}

export default async function ProductPage({ params }: PageParams) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    const moved = await findMovedSlug(slug);
    if (moved) permanentRedirect(productPath(moved));
    notFound();
  }

  const [related, usdRate, couponPen, reviews, gift, giftLeft] = await Promise.all([
    getRelatedProducts(product),
    getUsdRate(),
    getCouponPen(),
    getPublicReviews(3),
    getGiftPromo(),
    getGiftLeft(),
  ]);
  const productUrl = absoluteUrl(productPath(product.slug));
  const tagline = seoTagline(product);
  const discount = discountPercent(product.price, product.originalPrice);
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  const savings = discount && product.originalPrice ? product.originalPrice - product.price : null;
  const condition = conditionLabel(product.conditionGrade);

  // La gráfica dedicada va como fila propia, junto a las specs principales; si
  // estaba en "Especificaciones extra" no se repite abajo.
  const gpu = dedicatedGpu(product);
  const specs = [
    product.processor && { icon: "cpu", label: "Procesador", value: localizeLabel(product.processor) },
    product.ram && { icon: "memory", label: "Memoria RAM", value: withCapacityUnit(product.ram) },
    product.storage && { icon: "storage", label: "Almacenamiento", value: withCapacityUnit(product.storage) },
    gpu && { icon: "gpu", label: "Tarjeta gráfica", value: `${gpu} (dedicada)` },
    product.display && { icon: "screen", label: "Pantalla", value: localizeLabel(product.display) },
    product.batteryHealth && { icon: "battery", label: "Batería", value: localizeLabel(product.batteryHealth) },
    { icon: "verified", label: "Estado", value: condition },
    ...product.specs
      .filter((spec) => !(gpu && /\b(?:gpu|gr[aá]fic[ao]s?|graphics)\b/i.test(spec.label)))
      .map((spec) => ({ icon: "check-plain", label: localizeLabel(spec.label), value: localizeLabel(spec.value) })),
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  const brandLanding = landingBySlug(`laptops-${product.brand.toLowerCase()}`);
  const brandHref = brandLanding ? landingPath(brandLanding.slug) : "/laptops";
  const breadcrumbs = [
    { name: "Inicio", path: "/" },
    { name: `Laptops ${product.brand}`, path: brandHref },
    { name: product.name, path: productPath(product.slug) },
  ];

  // Cupón de reserva: solo en laptops en camino. El provider comparte el check
  // entre la tarjeta de compra, la barra móvil y el toast.
  const inTransit = isInTransit(product);
  const Scope = inTransit
    ? ({ children }: { children: ReactNode }) => <ReservationProvider couponPen={couponPen}>{children}</ReservationProvider>
    : Fragment;

  return (
    <main className="relative flex-1">
      <JsonLd data={[productJsonLd(product), breadcrumbJsonLd(breadcrumbs)]} />
      <Scope>
      {/* Pestañitas de promos pegadas al borde derecho (no tapan la página). */}
      <SideTabStack>
        <GiftNotice />
        {inTransit ? <ReservationToast /> : null}
      </SideTabStack>

      <div className="mx-auto max-w-[75rem] wide:max-w-[min(92vw,120rem)] px-4 pb-16 pt-6 md:px-8 md:pb-24 md:pt-10">
        <nav aria-label="Ruta de navegación" className="mb-6 text-sm text-on-surface-variant">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="transition-colors hover:text-on-background">Inicio</Link>
            </li>
            <li aria-hidden><Icon name="chevron-right" className="text-base" /></li>
            <li>
              <Link href={brandHref} className="transition-colors hover:text-on-background">Laptops {product.brand}</Link>
            </li>
            <li aria-hidden><Icon name="chevron-right" className="text-base" /></li>
            <li aria-current="page" className="line-clamp-1 max-w-[16rem] font-semibold text-on-background md:max-w-md">
              {product.name}
            </li>
          </ol>
        </nav>

        {/*
         * Desktop: gallery + details flow down the left column while the buy
         * card stays pinned on the right. Mobile order: gallery → buy → details.
         */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-14">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} alt={`${product.name} reacondicionada`} />
          </div>

          <div className="self-start lg:sticky lg:top-28 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
            <div className="glass rounded-3xl p-6 md:p-8">
              <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
                <span className="text-primary">{product.brand}</span>
                <span aria-hidden className="text-on-surface-variant">·</span>
                <span className="text-on-surface-variant">{condition}</span>
              </p>

              {/* Un solo H1 con los dos títulos: el modelo y para qué sirve (lo que la gente busca). */}
              <h1 className="mt-3 text-[1.75rem] font-extrabold leading-tight md:text-[2.1rem]">
                {product.name}
                {tagline ? (
                  <span className="mt-2 block text-base font-medium leading-snug text-on-surface-variant md:text-lg">
                    <span className="sr-only">: </span>
                    {tagline}
                  </span>
                ) : null}
              </h1>
              {reviews.count ? (
                <a
                  href="#opiniones-clientes"
                  className="mt-2 inline-flex items-center gap-2 text-sm text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
                >
                  <Stars value={reviews.average} size="sm" />
                  <span>
                    <strong className="font-semibold text-on-surface">{reviews.average.toFixed(1)}</strong> · {reviews.count}{" "}
                    {reviews.count === 1 ? "opinión verificada" : "opiniones verificadas"} de clientes
                  </span>
                </a>
              ) : null}

              {inTransit ? (
                <ReservationPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} usdRate={usdRate} />
              ) : (
                <>
              <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
                <p className="font-display text-5xl font-extrabold leading-none tracking-tight text-white">
                  {formatPrice(product.price, product.currency)}
                </p>
                {product.originalPrice && discount ? (
                  <p className="pb-1 text-lg text-on-surface-variant">
                    <span className="sr-only">Precio anterior: </span>
                    <s>{formatPrice(product.originalPrice, product.currency)}</s>
                  </p>
                ) : null}
              </div>
              {usd ? (
                <p className="mt-2 text-on-surface-variant">
                  o paga en dólares: <span className="font-bold text-on-background">{usd}</span>{" "}
                  <span className="text-sm">(ahorras hasta {formatPrice(siteConfig.usdPayment.discountPen, "PEN")})</span>
                </p>
              ) : null}
              {savings ? (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-deal-strong px-3 py-1 text-sm font-bold text-on-deal">
                  <Icon name="deal" /> Ahorras {formatPrice(savings, product.currency)} ({discount}%)
                </p>
              ) : null}
                </>
              )}

              <div className="mt-5">
                <StockStatus stock={product.stock} inTransit={inTransit} />
                {inTransit ? <p className="mt-1.5 text-sm leading-snug text-on-surface-variant">La fecha de llegada varía según la laptop: te la confirmamos por WhatsApp.</p> : null}
              </div>

              {/* Teléfonos: la promo va aquí (en PC está la pestañita lateral). */}
              {gift ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 py-1 pl-1.5 pr-3.5 text-sm font-semibold text-primary [@media(max-width:359px)]:text-xs md:hidden">
                  <span className="relative h-7 w-5 shrink-0">
                    <Image src="/promo/xiaomi-tag.webp" alt="" fill sizes="20px" className="object-contain" />
                  </span>
                  <span>
                    Xiaomi Tag de regalo · <b className="text-[#f6d48a]">{giftLeftLabel(giftLeft, "").toLowerCase()}</b>
                  </span>
                </p>
              ) : null}

              {inTransit ? (
                <div className="mt-5">
                  <ReservationCheck price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
                </div>
              ) : null}

              <div className="mt-6">
                <WhatsappOrderButton product={product} productUrl={productUrl} usdRate={usdRate} couponPen={couponPen} />
              </div>

              <ul className="mt-8 grid gap-2.5">
                {siteConfig.product.trustBadges.map((badge) => (
                  <li key={badge.label} className="flex items-center gap-3 text-[0.9375rem] font-medium text-on-surface">
                    <Icon name={badge.icon} className="text-xl text-primary" /> {badge.label}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-on-surface-variant/80">* {siteConfig.warranty.priceNote}</p>

              <p className="mt-7 flex gap-3 text-[0.9375rem] leading-relaxed text-on-surface-variant">
                <Icon name="verified" className="mt-0.5 text-xl text-primary" />
                <span>
                  <strong className="font-semibold text-on-surface">{siteConfig.promise.title}.</strong> {siteConfig.promise.body}
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-12 lg:col-span-7 lg:row-start-2">
            <section aria-labelledby="descripcion">
              <h2 id="descripcion" className="mb-4 text-2xl font-extrabold">Descripción</h2>
              {product.description ? (
                <RichText html={formatProductDescription(product.description)} className="product-description" />
              ) : (
                <p className="leading-relaxed text-on-surface-variant">{productSummary(product, 400)}</p>
              )}
              <p className="mt-5 flex gap-2.5 rounded-2xl bg-white/[0.05] p-4 text-sm leading-relaxed text-on-surface-variant">
                <Icon name="shield" className="mt-0.5 shrink-0 text-lg text-primary" />
                {siteConfig.product.softwareNote}
              </p>
              <p className="mt-3 flex gap-2.5 rounded-2xl bg-white/[0.05] p-4 text-sm leading-relaxed text-on-surface-variant">
                <Icon name="shield" className="mt-0.5 shrink-0 text-lg text-primary" />
                {siteConfig.product.discountNote}
              </p>
            </section>

            <section aria-labelledby="especificaciones">
              <h2 id="especificaciones" className="mb-2 text-2xl font-extrabold">Especificaciones</h2>
              <dl className="-mx-4">
                {specs.map((spec) => (
                  <div key={`${spec.label}-${spec.value}`} className="flex items-start justify-between gap-4 rounded-xl px-4 py-3.5 odd:bg-white/[0.04]">
                    <dt className="flex items-center gap-2.5 text-on-surface-variant">
                      <Icon name={spec.icon} className="text-lg text-primary" />
                      {spec.label}
                    </dt>
                    <dd className="text-right font-semibold">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {product.verdict ? (
              <section aria-labelledby="opinion">
                <h2 id="opinion" className="mb-4 text-2xl font-extrabold">Nuestra opinión</h2>
                <RichText html={product.verdict} className="rounded-2xl bg-primary/[0.07] p-5 text-lg text-on-surface" />
              </section>
            ) : null}
          </div>
        </div>

        {reviews.count ? (
          <section id="opiniones-clientes" aria-labelledby="opiniones-clientes-title" className="mt-16 scroll-mt-28 space-y-6 md:mt-20">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-1.5">
                <h2 id="opiniones-clientes-title" className="text-2xl font-extrabold md:text-3xl">
                  Lo que dicen nuestros clientes
                </h2>
                <p className="text-on-surface-variant">Opiniones de compras verificadas en {siteConfig.name}.</p>
              </div>
              <ReviewsSummary summary={reviews} />
            </div>
            <ReviewCards summary={reviews} carousel fourUp={false} />
            <Link
              href="/opiniones"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              Ver {reviews.count === 1 ? "la opinión" : `las ${reviews.count} opiniones`} <Icon name="arrow" />
            </Link>
          </section>
        ) : null}

        {related.length ? (
          <section aria-labelledby="relacionadas" className="mt-20 space-y-8">
            <h2 id="relacionadas" className="text-2xl font-extrabold md:text-3xl">
              Otras laptops que te pueden interesar
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id} className="h-full">
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {/* Mobile buy bar — the main CTA always within thumb reach */}
      <div
        data-sticky-cta
        className="fx-solid fixed inset-x-0 bottom-0 z-40 bg-surface/80 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur-2xl md:hidden"
      >
        <div className="flex items-center justify-between gap-3">
          {inTransit ? (
            <ReservationBarPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} usdRate={usdRate} />
          ) : (
          <div className="min-w-0">
            <p className="font-display text-2xl font-extrabold leading-none text-white">{formatPrice(product.price, product.currency)}</p>
            {usd ? <p className="mt-1 text-xs text-on-surface-variant">o {usd}</p> : null}
          </div>
          )}
          <WhatsappOrderButton product={product} productUrl={productUrl} usdRate={usdRate} couponPen={couponPen} compact />
        </div>
      </div>
      </Scope>
    </main>
  );
}
