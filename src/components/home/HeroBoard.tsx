import "./hero-board.css";
import localFont from "next/font/local";
import Link from "next/link";
import type { CSSProperties } from "react";
import { siteConfig } from "@/lib/config/site";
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
import { BOARD_NODES, BOARD_PINS, BOARD_TRACES, SPARKS } from "./hero-board";
import { ChipStage } from "./ChipStage";
import { HeroLogo } from "./HeroLogo";
import { PeruReach } from "./PeruReach";
import { RealShipmentsSlider } from "./RealShipmentsSlider";

/** Michroma (OFL) con solo las letras del español: 11 KB. */
const heroFont = localFont({ src: "../../app/fonts/michroma-400.woff2", weight: "400", variable: "--font-hero", display: "swap" });

const VIEW_BOX = "-2600 -1400 5200 2800";

/** La placa: pistas, soldaduras, patitas y las chispas que las recorren. */
function Board() {
  return (
    <div aria-hidden className="hb-board">
      <svg viewBox={VIEW_BOX}>
        <path id="hb-traces" d={BOARD_TRACES} className="hb-traces" />
        <path d={BOARD_NODES} className="hb-node" />
        <path d={BOARD_NODES} className="hb-node hb-node--hole" />
        <path d={BOARD_PINS} className="hb-pins" />
      </svg>
      {SPARKS.map(({ points, seconds, delay, phone }, i) => (
        <span
          key={i}
          className="hb-spark"
          data-phone={phone || undefined}
          style={
            {
              ...Object.fromEntries(points.flatMap(([x, y], k) => [[`--x${k}`, x / 1000], [`--y${k}`, y / 1000]])),
              "--t": `${seconds}s`,
              "--w": `${-delay * 1.7}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function ChipPanel({ product, usdRate, couponPen }: { product: Product; usdRate: number; couponPen: number }) {
  const usd = formatUsdEquivalent(product.price, product.currency, usdRate);
  const inTransit = isInTransit(product);
  const discount = discountPercent(product.price, product.originalPrice);
  const path = productPath(product.slug);
  return (
    <>
      <p className="hb-panel__status" data-deal={inTransit || product.stock <= 2 || undefined}>
        {inTransit ? IN_TRANSIT_LABEL : product.stock === 1 ? "Unidad única" : product.stock === 2 ? "Últimas 2 unidades" : "En stock"}
      </p>
      <p className="hb-panel__name">
        <Link href={path}>{product.name}</Link>
      </p>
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
 * Home hero, "placa REVOLT": the electric logo powers a circuit board and the
 * featured laptop is the chip plugged into it (the flyers are square, like a
 * processor). Same black, green, logo and circuits the store always had; the
 * title is set in Michroma.
 */
export async function HeroBoard({
  featured,
  available,
  rating,
  gift = false,
}: {
  featured: Product[];
  /** Laptops that can be ordered today (in stock + presale). */
  available: number;
  rating?: { average: number; count: number } | null;
  gift?: boolean;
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
          <ChipStage
            board={<Board />}
            surge={
              <svg viewBox={VIEW_BOX}>
                <use href="#hb-traces" />
              </svg>
            }
            chips={featured.map((product, i) => (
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
            panels={featured.map((product) => (
              <ChipPanel key={product.id} product={product} usdRate={usdRate} couponPen={couponPen} />
            ))}
          />
        ) : null}

        {gift ? <GiftStrip className="hb-gift border-0 md:hidden" /> : null}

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
              <b>{hero.freeShipping.title}</b>
              <span>
                {hero.freeShipping.sub}, {hero.freeShipping.note}
              </span>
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
