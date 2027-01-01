import "./hero.css";
import localFont from "next/font/local";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { LOGO_MARK } from "@/lib/envios/logo";
import { buildWhatsappUrl } from "@/lib/services/whatsapp";
import { getUsdRate } from "@/lib/services/exchange-rate";
import { getCouponPen } from "@/lib/repositories/settings";
import { discountPercent, formatPrice, formatUsdEquivalent } from "@/lib/utils/format";
import { absoluteUrl, productPath } from "@/lib/seo/structured-data";
import { IN_TRANSIT_LABEL, isInTransit, productCover, type Product } from "@/lib/types/product";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { SafeImage } from "@/components/ui/SafeImage";
import { Stars } from "@/components/reviews/Stars";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { GiftStrip } from "@/components/promo/GiftStrip";
import { FeaturedStage } from "./FeaturedStage";
import { HeroLogo } from "./HeroLogo";
import { PeruReach } from "./PeruReach";
import { RealShipmentsSlider } from "./RealShipmentsSlider";

/** Michroma (OFL) con solo las letras del español: 11 KB. */
const heroFont = localFont({ src: "../../app/fonts/michroma-400.woff2", weight: "400", variable: "--font-hero", display: "swap" });

const MARK_BOX = `0 0 ${LOGO_MARK.width} ${LOGO_MARK.height}`;

/** El símbolo de REVOLT, grande y tenue: la laptop queda dentro de su aro. */
function Mark() {
  return (
    <svg aria-hidden viewBox={MARK_BOX} className="hb-mark">
      <defs>
        <linearGradient id="hb-mark-fill" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#2fe0a6" stopOpacity="0.17" />
          <stop offset="1" stopColor="#12b480" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {/* Paint on the group: the flash reuses the bare path with its own stroke. */}
      <g fill="url(#hb-mark-fill)" stroke="url(#hb-mark-fill)" strokeWidth={7}>
        <path id="hb-mark-path" d={LOGO_MARK.d} />
      </g>
    </svg>
  );
}

function StagePanel({ product, position, usdRate, couponPen }: { product: Product; position: string; usdRate: number; couponPen: number }) {
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  const inTransit = isInTransit(product);
  const discount = discountPercent(product.price, product.originalPrice);
  const path = productPath(product.slug);
  return (
    <>
      <div className="hb-panel__head">
        <p className="hb-panel__status" data-deal={inTransit || product.stock <= 2 || undefined}>
          {inTransit ? IN_TRANSIT_LABEL : product.stock === 1 ? "Unidad única" : product.stock === 2 ? "Últimas 2 unidades" : "En stock"}
          <span aria-hidden className="hb-panel__count">
            {position}
          </span>
        </p>
        <p className="hb-panel__name">
          <Link href={path}>{product.name}</Link>
        </p>
      </div>
      <div className="hb-panel__buy">
        <div>
          <p className="hb-panel__price">{formatPrice(product.price, product.currency)}</p>
          <p className="hb-panel__meta">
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
        <div className="hb-panel__cta">
          <Link href={path} className="hb-btn hb-btn--quiet">
            Ver detalles
          </Link>
          <WhatsappLink
            href={buildWhatsappUrl(product, { productUrl: absoluteUrl(path), usdRate, couponPen })}
            source="hero_destacada"
            product={product.slug}
            className="hb-btn"
          >
            <WhatsappIcon /> La quiero
          </WhatsappLink>
        </div>
      </div>
    </>
  );
}

/**
 * Home hero: the big electric logo with the title in Michroma on one side and,
 * on the other, the featured laptop inside the ring of the REVOLT mark, which
 * lights up for an instant every time the laptop changes.
 */
export async function Hero({
  featured,
  available,
  rating,
  gift = false,
  giftLeft = null,
}: {
  featured: Product[];
  /** Laptops that can be ordered today (in stock + presale). */
  available: number;
  rating?: { average: number; count: number } | null;
  gift?: boolean;
  /** Xiaomi Tags left (null = no number saved). */
  giftLeft?: number | null;
}) {
  const { hero, purchasePage } = siteConfig.home;
  const { warranty } = siteConfig;
  const [usdRate, couponPen] = await Promise.all([getUsdRate(), getCouponPen()]);
  // "Laptops | reacondicionadas | en Perú": one word per line on PC, two lines on phones.
  const [lead, middle, ...tail] = hero.title.split(" ");

  return (
    <section aria-labelledby="hero-title" className={`hb ${heroFont.variable}`}>
      <div aria-hidden className="hb-glow" />
      <div className="hb-inner">
        <div className="hb-brand">
          {/* En teléfonos el logo ya está en la barra de arriba. */}
          <div className="hb-logo">
            <HeroLogo />
          </div>
          <h1 id="hero-title" className="hb-title">
            <span className="hb-title__lead">{lead}</span>{" "}
            <span className="hb-title__rest">
              <span>{middle}</span> <span className="hb-title__place">{tail.join(" ")}</span>
            </span>
          </h1>
        </div>

        <div className="hb-say">
          <p>{hero.pitch}</p>
          <div className="hb-say__cta">
            <Link href="/#laptops" className="hb-btn hb-btn--main">
              Ver las {available} laptops <Icon name="arrow" />
            </Link>
            <Link href={purchasePage.path} className="hb-link">
              <Icon name="shield" /> {hero.safeLink}
            </Link>
          </div>
        </div>

        {featured.length ? (
          <FeaturedStage
            mark={<Mark />}
            surge={
              <svg viewBox={MARK_BOX} className="hb-mark">
                <use href="#hb-mark-path" />
              </svg>
            }
            flyers={featured.map((product, i) => (
              <Link key={product.id} href={productPath(product.slug)} tabIndex={-1} draggable={false}>
                <SafeImage
                  src={productCover(product)}
                  alt={`${product.name} reacondicionada`}
                  fill
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  sizes="(min-width: 1024px) 28rem, 76vw"
                  className="object-cover"
                />
              </Link>
            ))}
            panels={featured.map((product, i) => (
              <StagePanel key={product.id} product={product} position={`${i + 1}/${featured.length}`} usdRate={usdRate} couponPen={couponPen} />
            ))}
          />
        ) : null}

        {gift ? <GiftStrip left={giftLeft} className="hb-gift border-0 md:hidden" /> : null}

        <ul className="hb-facts">
          <li>
            <b>{warranty.months} meses</b>
            <span>de garantía</span>
          </li>
          {rating ? (
            <li>
              <Link href="/opiniones">
                <b>
                  {rating.average.toFixed(1)} <Stars value={rating.average} size="sm" />
                </b>
                <span>
                  en {rating.count} {rating.count === 1 ? "opinión" : "opiniones"}
                </span>
              </Link>
            </li>
          ) : null}
          <li className="hb-facts__ship">
            <PeruReach className="hb-peru" />
            <div>
              <b>{hero.shippingCard.title}</b>
              <span>{hero.shippingCard.sub}</span>
            </div>
          </li>
          <li className="hb-facts__slider">
            <RealShipmentsSlider href="/nuestros-envios" label={hero.shipmentsLink} hint={hero.shipmentsHint} />
          </li>
        </ul>
      </div>
    </section>
  );
}
