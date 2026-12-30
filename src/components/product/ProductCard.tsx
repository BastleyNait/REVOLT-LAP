import Link from "next/link";
import { getUsdRate } from "@/lib/services/exchange-rate";
import type { Product } from "@/lib/types/product";
import { isInTransit, productCover } from "@/lib/types/product";
import { getCardStyle, getCouponPen } from "@/lib/repositories/settings";
import { CouponTag } from "./CouponTag";
import { SafeImage } from "@/components/ui/SafeImage";
import { discountPercent, formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { conditionLabel, localizeLabel, withCapacityUnit } from "@/lib/utils/localize";
import { productPath } from "@/lib/seo/structured-data";
import { Icon } from "@/components/ui/Icon";
import SpotlightCard from "@/components/SpotlightCard";
import { StockStatus } from "./StockStatus";
import { dedicatedGpu } from "@/lib/utils/gpu";
import { cn } from "@/lib/utils/cn";
import { CardLightRays } from "./CardLightRays";
import { ShareButton } from "./ShareButton";
import { CardCarousel } from "./CardCarousel";
import { batteryLabel, cardSpecLine } from "@/lib/utils/card-facts";

/**
 * Frosted-glass catalogue card inside a React Bits SpotlightCard (a brand-green
 * light follows the mouse). The title link is "stretched" over the whole card,
 * so the card is one big tap target without nesting interactive elements.
 * Hover is a near-imperceptible lift (seen tens of times per visit).
 */
export async function ProductCard({ product }: { product: Product }) {
  const [usdRate, couponPen, style] = await Promise.all([getUsdRate(), getCouponPen(), getCardStyle()]);
  // Teléfonos: tarjeta chica de dos por fila. Desde `sm`, la tarjeta de siempre.
  return (
    <>
      <MobileCard product={product} usdRate={usdRate} couponPen={couponPen} />
      <div className="hidden h-full sm:block">
        <DesktopCard product={product} usdRate={usdRate} couponPen={couponPen} style={style} />
      </div>
    </>
  );
}

function DesktopCard({
  product,
  usdRate,
  couponPen,
  style,
}: {
  product: Product;
  usdRate: number;
  couponPen: number;
  style: Awaited<ReturnType<typeof getCardStyle>>;
}) {
  const href = productPath(product.slug);
  const discount = discountPercent(product.price, product.originalPrice);
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  // Con gráfica dedicada la tarjeta suma una línea, pero no crece: RAM y
  // almacenamiento pasan a compartir fila y la GPU ocupa la tercera.
  const gpu = dedicatedGpu(product);
  const specs = [
    product.processor && { icon: "cpu", value: localizeLabel(product.processor), wide: true },
    product.ram && { icon: "memory", value: withCapacityUnit(product.ram), wide: false },
    product.storage && { icon: "storage", value: withCapacityUnit(product.storage), wide: false },
    gpu && { icon: "gpu", value: gpu, wide: true },
  ].filter(Boolean) as { icon: string; value: string; wide: boolean }[];

  // Laptops en camino: el cupón de reserva se anuncia junto al precio.
  const couponChip = isInTransit(product) && product.currency === "PEN" ? formatPrice(couponPen, "PEN") : null;

  const cover = productCover(product);

  if (style === "compact") {
    return (
      <CompactCard
        product={product}
        href={href}
        cover={cover}
        discount={discount}
        usd={usd}
        couponChip={couponChip}
      />
    );
  }

  return (
    <SpotlightCard
      spotlightColor="rgba(18, 180, 128, 0.18)"
      className="group h-full rounded-[2rem] bg-[#050807] shadow-[0_20px_50px_-20px_rgb(0_0_0/0.9)] transition-[transform] duration-200 ease-out-strong hover:-translate-y-1"
    >
      {/* Ambient glow: the same photo, enlarged, darkened and blurred, behind the laptop.
          A 16px copy stretched over the card is already soft, so a light blur
          finishes it — a 64px blur over the whole area was the costly part. */}
      <div aria-hidden className="fx-rich-only pointer-events-none absolute inset-x-0 top-0 h-3/5 overflow-hidden [mask-image:linear-gradient(to_bottom,black,transparent)]">
        <SafeImage src={cover} alt="" fill sizes="16px" className="scale-150 object-cover opacity-40 blur-xl brightness-[0.3] saturate-150" />
      </div>

      {/* Versión liviana del brillo de arriba: un degradado, sin foto desenfocada. */}
      <div aria-hidden className="fx-lite-only pointer-events-none absolute inset-x-0 top-0 h-3/5 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgb(18_180_128/0.14),transparent)]" />

      <CardLightRays uid={product.id} />

      <article className="relative flex h-full flex-col">
        {/*
         * Photo melts into the card: a radial mask keeps the laptop in focus
         * and dissolves the light table/wall around it into the black card.
         */}
        <div className="card-photo relative aspect-[4/3] [-webkit-mask-composite:source-in] [mask-composite:intersect] [mask-image:radial-gradient(ellipse_58%_60%_at_50%_46%,black_38%,transparent_100%),linear-gradient(to_bottom,black_55%,transparent_96%)]">
          <SafeImage
            src={cover}
            alt={`${product.name} reacondicionada`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (min-width: 1921px) 20vw, 380px"
            className="scale-[0.94] object-cover brightness-[0.85] contrast-[1.15] saturate-[1.15] transition-transform duration-500 ease-out-strong group-hover:scale-[0.98]"
          />
        </div>
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-black/50 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-md">
            <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
            {conditionLabel(product.conditionGrade)}
          </span>
          {discount ? (
            <span className="rounded-full bg-deal-strong px-2.5 py-1 text-xs font-bold text-on-deal">-{discount}%</span>
          ) : null}
        </div>

        <div className="-mt-3 flex flex-1 flex-col gap-4 px-6 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{product.brand}</p>
            <h3 className="mt-2 line-clamp-2 text-xl font-bold leading-snug transition-colors duration-200 group-hover:text-primary">
              <Link
                href={href}
                className="outline-none after:absolute after:inset-0 after:rounded-[2rem] after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-primary"
              >
                {product.name}
              </Link>
            </h3>
          </div>

          {specs.length ? (
            <ul
              className={cn(
                "text-[0.9375rem] text-on-surface-variant",
                gpu ? "grid grid-cols-2 gap-x-4 gap-y-2" : "space-y-2",
              )}
            >
              {specs.map((spec) => (
                <li key={spec.icon} className={cn("flex min-w-0 items-center gap-3", gpu && spec.wide && "col-span-2")}>
                  <Icon name={spec.icon} className="text-lg text-primary" />
                  <span className="line-clamp-1">{spec.value}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-auto space-y-3 pt-5">
            <div className={cn(couponChip && "flex items-end justify-between gap-3")}>
              <div className="min-w-0">
                <p className="font-display text-[2rem] font-extrabold leading-none tracking-tight text-[#c8ffe9]">
                  {formatPrice(product.price, product.currency)}
                </p>
                {product.originalPrice && discount ? (
                  <p className="mt-1.5 text-sm text-on-surface-variant line-through">
                    {formatPrice(product.originalPrice, product.currency)}
                  </p>
                ) : null}
                {usd ? <p className="mt-1 text-sm text-on-surface-variant">o {usd}</p> : null}
              </div>
              {couponChip ? (
                <CouponTag amount={couponChip} />
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-2">
              <StockStatus stock={product.stock} inTransit={isInTransit(product)} compact pill />
              <ShareButton href={href} label={product.name} className="-mr-2" />
            </div>
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}

const CARD_SHELL =
  "group h-full rounded-[1.75rem] transition-[transform,background-color] duration-200 ease-out-strong hover:-translate-y-1 hover:bg-white/[0.045]";

/**
 * Compact version (chosen in /admin/configuracion): the promo image already
 * shows the specs, so it is shown whole (square, no fade over its edges) and
 * the card keeps only name, price, coupon and availability, as in the hero.
 * No box: photo and text sit on the page; a soft tint shows up on hover.
 */
function CompactCard({
  product,
  href,
  cover,
  discount,
  usd,
  couponChip,
}: {
  product: Product;
  href: string;
  cover: string;
  discount: number | null;
  usd: string | null;
  couponChip: string | null;
}) {
  return (
    <SpotlightCard spotlightColor="rgba(18, 180, 128, 0.18)" className={CARD_SHELL}>
      <article className="relative flex h-full flex-col">
        <div className="relative aspect-square overflow-hidden rounded-[1.75rem]">
          <CardCarousel
            href={href}
            label={product.name}
            className="h-full"
            dotsClassName="bottom-5"
            slides={carouselImages(product, cover).map((src, i) => (
              <SafeImage
                key={src}
                src={src}
                alt={i === 0 ? `${product.name} reacondicionada` : ""}
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 50vw, (min-width: 1921px) 20vw, 380px"
                className="object-cover"
              />
            ))}
          />
        </div>

        <div className="flex flex-1 flex-col gap-3 px-3 pb-4 pt-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                {product.brand}
                <span className="font-normal normal-case tracking-normal text-on-surface-variant"> · {conditionLabel(product.conditionGrade)}</span>
              </p>
              <ShareButton href={href} label={product.name} className="relative z-10 -my-2 -mr-2" />
            </div>
            <h3 className="mt-1.5 line-clamp-2 text-lg font-bold leading-snug transition-colors duration-200 group-hover:text-primary">
              <Link
                href={href}
                className="outline-none after:absolute after:inset-0 after:rounded-[1.75rem] after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-primary"
              >
                {product.name}
              </Link>
            </h3>
          </div>

          <div className="mt-auto space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-[1.9rem] font-extrabold leading-none tracking-tight text-[#c8ffe9]">
                  {formatPrice(product.price, product.currency)}
                </p>
                {product.originalPrice && discount ? (
                  <p className="mt-1.5 flex items-center gap-2 text-sm text-on-surface-variant">
                    <s>{formatPrice(product.originalPrice, product.currency)}</s>
                    <span className="rounded-full bg-deal-strong px-2 py-0.5 text-xs font-bold text-on-deal">-{discount}%</span>
                  </p>
                ) : null}
                {usd ? <p className="mt-1 text-sm text-on-surface-variant">o {usd}</p> : null}
              </div>
              {couponChip ? <CouponTag amount={couponChip} /> : null}
            </div>
            <StockStatus stock={product.stock} inTransit={isInTransit(product)} compact />
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}

/**
 * Tarjeta para teléfonos, dos por fila: la foto real del equipo (no el flyer,
 * que a este tamaño no se lee), el nombre, una línea de specs, el precio y el
 * estado en pocas palabras. Toda la tarjeta es el enlace.
 */
function MobileCard({ product, usdRate, couponPen }: { product: Product; usdRate: number; couponPen: number }) {
  const href = productPath(product.slug);
  const inTransit = isInTransit(product);
  const soldOut = !inTransit && product.stock <= 0;
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  const photo = productCover(product);
  const specLine = cardSpecLine(product);
  const battery = batteryLabel(product);
  const coupon = inTransit && product.currency === "PEN" ? formatPrice(couponPen, "PEN") : null;
  const status = inTransit
    ? { label: "Preventa", dot: "bg-deal", text: "text-deal" }
    : soldOut
      ? { label: "Vendida", dot: "bg-on-surface-variant", text: "text-on-surface-variant" }
      : { label: product.stock === 1 ? "Última unidad" : "En stock", dot: "bg-primary", text: "text-primary" };

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-[1.25rem] transition-colors duration-150 active:bg-white/[0.05] sm:hidden",
        soldOut && "opacity-70",
      )}
    >
      <div className="relative aspect-square overflow-hidden rounded-[1.25rem]">
        <CardCarousel
          href={href}
          label={product.name}
          className="h-full"
          slides={carouselImages(product, photo).map((src, i) => (
            <SafeImage
              key={src}
              src={src}
              alt={i === 0 ? `${product.name} reacondicionada` : ""}
              fill
              loading="lazy"
              sizes="50vw"
              className={cn("object-cover", soldOut && "grayscale-[0.6]")}
            />
          ))}
        />
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-2 pt-3">
        <p className="truncate text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-primary">
          {product.brand}
          <span className="font-normal normal-case tracking-normal text-on-surface-variant"> · {conditionLabel(product.conditionGrade)}</span>
        </p>
        <h3 className="mt-1 line-clamp-2 text-[0.8125rem] font-bold leading-snug">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-[1.25rem] focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {product.name}
          </Link>
        </h3>
        {specLine ? <p className="mt-1 line-clamp-1 text-[0.6875rem] text-on-surface-variant">{specLine}</p> : null}
        {battery ? (
          <p className="mt-0.5 flex items-center gap-1 text-[0.6875rem] text-on-surface-variant">
            <Icon name="battery" className="text-xs text-primary" /> Batería {battery}
          </p>
        ) : null}

        <div className="mt-auto pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="font-display text-xl font-extrabold leading-none tracking-tight text-[#c8ffe9]">{formatPrice(product.price, product.currency)}</p>
            {coupon ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-deal-strong px-2 py-0.5 text-[0.6875rem] font-extrabold text-white">
                <Icon name="deal" className="text-xs" />-{coupon.replace(/\s/g, "")}
              </span>
            ) : null}
          </div>
          {usd ? <p className="mt-1 text-[0.6875rem] text-on-surface-variant">o {usd}</p> : null}
          <p className={cn("mt-1.5 flex items-center gap-1.5 text-[0.6875rem] font-semibold", status.text)}>
            <span className={cn("h-1.5 w-1.5 rounded-full", status.dot)} />
            {status.label}
          </p>
        </div>
      </div>
    </article>
  );
}

/**
 * Vendida en miniatura: foto, nombre y precio, sin carrusel. En "Todas" las
 * vendidas van en una fila que se desliza, para no alargar la página.
 */
export function SoldCard({ product }: { product: Product }) {
  return (
    <article className="group relative">
      <div className="relative aspect-square overflow-hidden rounded-[1.25rem] opacity-60 grayscale-[0.5] transition-[opacity,filter] duration-200 group-hover:opacity-100 group-hover:grayscale-0">
        <SafeImage src={productCover(product)} alt="" fill loading="lazy" sizes="(max-width: 640px) 42vw, 15rem" className="object-cover" />
      </div>
      <h4 className="mt-3 line-clamp-2 px-1 text-sm font-semibold leading-snug">
        <Link
          href={productPath(product.slug)}
          className="outline-none after:absolute after:inset-0 after:rounded-[1.25rem] after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-primary"
        >
          {product.name}
        </Link>
      </h4>
      <p className="mt-1 px-1 text-sm text-on-surface-variant">{formatPrice(product.price, product.currency)} · Vendida</p>
    </article>
  );
}

/** Hasta 5 fotos para el carrusel de la tarjeta, empezando por `first`. */
function carouselImages(product: Product, first: string): string[] {
  return [first, ...product.images.filter((url) => url !== first)].slice(0, 5);
}
