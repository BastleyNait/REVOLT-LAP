import "./home.css";
import Link from "next/link";
import { Star } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { formatPrice } from "@/lib/utils/format";
import { buttonClasses } from "@/components/ui/Button";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { Scene } from "@/components/fx/Scene";
import type { Product } from "@/lib/types/product";
import { FeaturedShowcase } from "./FeaturedShowcase";
import { HeroBackground } from "./HeroBackground";
import { GiftStrip } from "@/components/promo/GiftStrip";

/**
 * Home hero: the promise (page <h1>) on the left and the featured laptop on
 * the right, over the brand bolt. No boxes: the facts are plain numbers and
 * the photo fades into the background. On phones the laptop goes right under
 * the title (see .hm-hero__copy). Same look as the other views.
 */
export function Hero({
  minPrice,
  featured,
  rating,
  gift = false,
}: {
  minPrice: number | null;
  featured: Product[];
  /** Average of the published reviews; the third fact shows only when there are any. */
  rating?: { average: number; count: number } | null;
  /** Promo del Xiaomi Tag activa: en teléfonos va como franja (en PC es la ventana). */
  gift?: boolean;
}) {
  const { hero } = siteConfig.home;
  const { freeShipping } = hero;
  // "Laptops reacondicionadas | en Perú": the end of the title takes the brand gradient.
  const cut = hero.title.lastIndexOf(" en ");
  const [lead, tail] = cut > 0 ? [hero.title.slice(0, cut), hero.title.slice(cut + 1)] : [hero.title, ""];

  return (
    <Scene mode="exit" labelledBy="hero-title" className="hm-hero">
      <HeroBackground />

      <div className="hm-hero__inner">
        <div className="hm-hero__copy">
          <div className="hm-hero__title">
            <p className="eyebrow mb-4 hidden md:inline-flex">Tienda online en {siteConfig.business.city}</p>
            <h1 id="hero-title">
              {lead} {tail ? <span className="brand-grad">{tail}</span> : null}
            </h1>
          </div>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-surface-variant md:text-xl wide:max-w-[44rem] wide:text-[1.4rem]">
            {hero.pitch}
          </p>

          <div className="hm-hero__cta">
            <Link href="/#laptops" className={buttonClasses({ variant: "primary", size: "lg", className: "min-h-14" })}>
              {hero.ctaLabel} <Icon name="arrow" />
            </Link>
            <WhatsappLink
              href={generalWhatsappUrl()}
              source="hero"
              className={buttonClasses({ variant: "outline", size: "lg", className: "min-h-14" })}
            >
              <WhatsappIcon className="text-xl" /> WhatsApp
            </WhatsappLink>
            {minPrice ? <p className="hidden pl-1 text-on-surface-variant md:block">Desde {formatPrice(minPrice)}</p> : null}
          </div>

          {gift ? <GiftStrip className="hm-hero__gift mt-4 md:hidden" /> : null}

          <ul className="hm-facts">
            <li>
              <b>{siteConfig.warranty.months} meses</b>
              <span>de garantía</span>
            </li>
            <li>
              <b>{freeShipping.title.replace(/^Envío /, "").replace(/^./, (c) => c.toUpperCase())}</b>
              <span>
                envío {freeShipping.sub}, {freeShipping.note}
              </span>
            </li>
            {rating ? (
              <li>
                <Link href="/opiniones" className="group block">
                  <b>
                    {rating.average.toFixed(1)} <Star aria-hidden fill="#fbbf24" stroke="none" />
                  </b>
                  <span className="transition-colors duration-150 group-hover:text-white">
                    en {rating.count} {rating.count === 1 ? "opinión" : "opiniones"}
                  </span>
                </Link>
              </li>
            ) : null}
          </ul>

          <Link
            href={siteConfig.home.purchasePage.path}
            className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-on-background transition-colors duration-150 hover:text-primary md:mt-8"
          >
            <Icon name="shield" className="text-lg text-primary" /> {hero.safeLink} <Icon name="arrow" className="text-primary" />
          </Link>
        </div>

        {featured.length ? (
          <div className="hm-hero__show">
            <FeaturedShowcase products={featured} />
          </div>
        ) : null}
      </div>
    </Scene>
  );
}
