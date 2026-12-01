import Link from "next/link";
import type { Product } from "@/lib/types/product";
import { isInTransit, productCover } from "@/lib/types/product";
import { siteConfig } from "@/lib/config/site";
import { formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { localizeLabel, withCapacityUnit } from "@/lib/utils/localize";
import { productPath } from "@/lib/seo/structured-data";
import { SafeImage } from "@/components/ui/SafeImage";
import { Icon } from "@/components/ui/Icon";
import { getUsdRate } from "@/lib/services/exchange-rate";
import { CarouselTrack } from "./CarouselTrack";
import { getCouponPen } from "@/lib/repositories/settings";
import { CouponTag } from "@/components/product/CouponTag";

function view(product: Product, usdRate: number, couponPen: number) {
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  const inTransit = isInTransit(product);
  const coupon = inTransit && product.currency === "PEN" ? formatPrice(couponPen, "PEN") : null;
  const specs = [
    product.processor && localizeLabel(product.processor),
    product.ram && withCapacityUnit(product.ram),
    product.storage && withCapacityUnit(product.storage),
  ].filter(Boolean) as string[];
  const status = inTransit
    ? { label: "Preventa · llega en 10 a 15 días", dot: "bg-deal", text: "text-deal" }
    : product.stock <= 2
      ? { label: product.stock === 1 ? "Unidad única" : "Últimas unidades", dot: "bg-deal", text: "text-deal" }
      : { label: "En stock", dot: "bg-primary", text: "text-primary" };
  return { usd, coupon, specs, status };
}

function Spotlight({ product, eager, usdRate, couponPen }: { product: Product; eager: boolean; usdRate: number; couponPen: number }) {
  const { usd, coupon, specs, status } = view(product, usdRate, couponPen);
  return (
    <Link href={productPath(product.slug)} className="group block rounded-[1.6rem] outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.4rem] bg-black/40 short:aspect-[16/10]">
        {/* 4:3 (most screens): the photo fills the box, as always. On short
            screens the box turns 16:10 and cover would cut the top and bottom
            of the square promo images, so there it is shown whole (contain)
            with the sides filled: a blurred copy with rich effects, a plain
            glow in lite mode (which turns every blur off). */}
        <SafeImage
          src={productCover(product)}
          alt=""
          aria-hidden
          fill
          sizes="32px"
          className="fx-rich-only hidden scale-125 object-cover short:block opacity-60 blur-2xl brightness-[0.45] saturate-150"
        />
        {/* Lite effects (no blur): a plain glow instead of the blurred copy. */}
        <span
          aria-hidden
          className="fx-lite-only absolute inset-0 hidden short:block bg-[radial-gradient(ellipse_70%_80%_at_50%_50%,rgb(18_180_128/0.22),rgb(2_12_8/0.9)_75%)]"
        />
        <SafeImage
          src={productCover(product)}
          alt={`${product.name} reacondicionada`}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1600px) 30vw, (min-width: 1024px) 27rem, 90vw"
          className="object-cover brightness-[0.95] contrast-[1.06] saturate-[1.08] transition-transform duration-700 ease-out-strong group-hover:scale-[1.03] short:object-contain"
        />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgb(2_12_8/0.7))] short:hidden" />
      </div>

      <div className="px-1 pt-4 short:pt-3">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.3em] text-primary">{product.brand}</p>
        <h3 className="mt-1.5 line-clamp-2 text-lg font-bold leading-snug text-white transition-colors duration-200 group-hover:text-primary short:text-base wide:text-xl">
          {product.name}
        </h3>
        {specs.length ? <p className="mt-1.5 line-clamp-1 text-sm text-white/70">{specs.join(" · ")}</p> : null}

        <div className="mt-4 flex items-end justify-between gap-3 short:mt-3">
          <div>
            <p className="font-display text-3xl font-extrabold leading-none tracking-tight text-[#c8ffe9] wide:text-4xl">
              {formatPrice(product.price, product.currency)}
            </p>
            <p className={`mt-2 flex flex-wrap items-center gap-x-1.5 text-xs font-semibold ${status.text}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot} animate-pulse motion-reduce:animate-none`} />
              {status.label}
              {usd ? <span className="font-normal text-white/45">· o {usd}</span> : null}
            </p>
          </div>
          {coupon ? (
            <CouponTag amount={coupon} className="mb-1.5 mr-1.5" />
          ) : (
            <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-white/[0.08] px-4 text-sm font-bold text-white transition-colors duration-200 group-hover:bg-primary group-hover:text-on-primary">
              Ver laptop <Icon name="arrow" />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/**
 * Hero carousel of the featured laptops (marked "Destacado" in the admin):
 * ONE laptop per slide, big and calm, with arrows, dots, swipe and a gentle
 * autoplay. No borders: the panel fades out on every side into the hero.
 */
export async function FeaturedShowcase({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  const [usdRate, couponPen] = await Promise.all([getUsdRate(), getCouponPen()]);

  return (
    <CarouselTrack
      label="Laptops destacadas"
      heading={
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-white/80 wide:text-sm">
          <Icon name="sparkles" className="text-base text-primary" />
          {siteConfig.home.hero.featuredLabel}
        </p>
      }
      slides={products.map((product, i) => (
        <Spotlight key={product.id} product={product} eager={i === 0} usdRate={usdRate} couponPen={couponPen} />
      ))}
    />
  );
}
