import "./hero-stage.css";
import localFont from "next/font/local";
import Link from "next/link";
import { Star } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { buildWhatsappUrl } from "@/lib/services/whatsapp";
import { getUsdRate } from "@/lib/services/exchange-rate";
import { getCouponPen } from "@/lib/repositories/settings";
import { discountPercent, formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { absoluteUrl, productPath } from "@/lib/seo/structured-data";
import { landingBySlug, landingPath } from "@/lib/seo/landings";
import { LOGO_MARK } from "@/lib/envios/logo";
import { IN_TRANSIT_LABEL, isInTransit, productCover, type Product } from "@/lib/types/product";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { GiftStrip } from "@/components/promo/GiftStrip";
import { Scene } from "@/components/fx/Scene";
import { LaptopStage } from "./LaptopStage";

/**
 * Unbounded (OFL), solo el peso 800 y las letras del español: 11 KB. Si se
 * cambia de fuente hay que actualizar --lead-em y --rest-em en hero-stage.css.
 */
const heroFont = localFont({ src: "../../app/fonts/unbounded-800.woff2", weight: "800", variable: "--font-hero", display: "swap" });

/** Category pages offered right in the hero (internal links with the words people search). */
const FINDER = ["laptops-economicas-para-estudiantes", "laptops-para-programar", "laptops-para-trabajo", "laptops-thinkpad", "laptops-hp", "laptops-baratas"];

function StagePanel({ product, usdRate, couponPen }: { product: Product; usdRate: number; couponPen: number }) {
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  const inTransit = isInTransit(product);
  const discount = discountPercent(product.price, product.originalPrice);
  const path = productPath(product.slug);

  return (
    <>
      <p className="ls-panel__status" data-deal={inTransit || product.stock <= 2 || undefined}>
        {inTransit ? IN_TRANSIT_LABEL : product.stock === 1 ? "Unidad única" : product.stock === 2 ? "Últimas 2 unidades" : "En stock"}
      </p>
      <p className="ls-panel__name">
        <Link href={path}>{product.name}</Link>
      </p>
      <div className="ls-panel__buy">
        <div>
          <p className="ls-panel__price">{formatPrice(product.price, product.currency)}</p>
          <p className="ls-panel__meta">
            {product.originalPrice && discount ? (
              <>
                <span className="sr-only">Precio anterior: </span>
                <s>{formatPrice(product.originalPrice, product.currency)}</s> <b>-{discount}%</b>
              </>
            ) : usd ? (
              `o ${usd}`
            ) : null}
          </p>
        </div>
        <div className="ls-panel__cta">
          <WhatsappLink
            href={buildWhatsappUrl(product, { productUrl: absoluteUrl(path), usdRate, couponPen })}
            source="hero_destacada"
            product={product.slug}
            className="hs-btn hs-btn--main"
          >
            <WhatsappIcon /> La quiero
          </WhatsappLink>
          <Link href={path} className="hs-btn">
            Ver detalles
          </Link>
        </div>
      </div>
    </>
  );
}

/**
 * Home hero, "elige tu máquina": the title as a wide block (it is the page
 * <h1>, painted at once so it is also the fastest thing on screen) and a 3D
 * stage where the featured laptops take turns in front, each with its price
 * and WhatsApp button. Same black and green beams as the store's flyers.
 */
export async function HeroStage({
  featured,
  available,
  brands,
  rating,
  gift = false,
}: {
  featured: Product[];
  /** Laptops that can be ordered today (in stock + presale). */
  available: number;
  /** Brands that can be ordered today, e.g. ["Lenovo", "HP"]. */
  brands: string[];
  rating?: { average: number; count: number } | null;
  gift?: boolean;
}) {
  const { hero } = siteConfig.home;
  const { payment, warranty } = siteConfig;
  const [usdRate, couponPen] = await Promise.all([getUsdRate(), getCouponPen()]);
  // "Laptops | reacondicionadas en Perú": first word huge, the rest justified under it.
  const cut = hero.title.indexOf(" ");
  const [lead, rest] = [hero.title.slice(0, cut), hero.title.slice(cut + 1)];

  return (
    <Scene mode="exit" labelledBy="hero-title" className={`hs ${heroFont.variable}`}>
      <div aria-hidden className="hs-bg">
        <span className="hs-beam" />
        <span className="hs-beam" />
        <span className="hs-beam" />
        <span className="hs-beam" />
        <svg className="hs-mark" viewBox={`-80 -80 ${LOGO_MARK.width + 160} ${LOGO_MARK.height + 160}`}>
          <path d={LOGO_MARK.d} />
        </svg>
        <span className="hs-floor" />
      </div>

      <div className="hs-inner">
        <h1 id="hero-title" className="hs-title">
          <span className="hs-title__lead">{lead}</span> <span className="hs-title__rest">{rest}</span>
        </h1>

        {featured.length ? (
          <LaptopStage
            names={featured.map((product) => product.name)}
            cards={featured.map((product, i) => (
              <Link key={product.id} href={productPath(product.slug)} tabIndex={-1} draggable={false}>
                <SafeImage
                  src={productCover(product)}
                  alt={`${product.name} reacondicionada`}
                  fill
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  sizes="(min-width: 1024px) 26rem, 72vw"
                  className="object-cover"
                />
              </Link>
            ))}
            panels={featured.map((product) => (
              <StagePanel key={product.id} product={product} usdRate={usdRate} couponPen={couponPen} />
            ))}
          />
        ) : null}

        {gift ? <GiftStrip className="hs-gift md:hidden" /> : null}

        <div className="hs-pitch">
          <p>
            {brands.length ? `${brands.join(" y ")} revisadas` : "Revisadas"} por técnicos. Sepárala con {formatPrice(payment.depositPen, "PEN")} y paga el resto{" "}
            <strong>cuando ya esté enviada a tu nombre</strong>.
          </p>
          <Link href="/#laptops" className="hs-all">
            Ver las {available} laptops disponibles <Icon name="arrow" />
          </Link>
        </div>

        <ul className="hs-facts">
          <li>
            <b>{warranty.months} meses</b> de garantía
          </li>
          <li>
            <b>Envío gratis</b> {hero.freeShipping.note}
          </li>
          {rating ? (
            <li>
              <Link href="/opiniones">
                <b>
                  {rating.average.toFixed(1)} <Star aria-hidden fill="#fbbf24" stroke="none" />
                </b>{" "}
                en {rating.count} {rating.count === 1 ? "opinión" : "opiniones"}
              </Link>
            </li>
          ) : null}
        </ul>
      </div>

      <nav aria-label="¿Para qué la necesitas?" className="hs-finder">
        <p>¿Para qué la necesitas?</p>
        <ul>
          {FINDER.map((slug) => landingBySlug(slug))
            .filter((landing) => landing !== undefined)
            .map((landing) => (
              <li key={landing.slug}>
                <Link href={landingPath(landing.slug)}>{landing.label}</Link>
              </li>
            ))}
        </ul>
      </nav>
    </Scene>
  );
}
