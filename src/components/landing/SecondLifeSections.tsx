import Link from "next/link";
import type { Landing } from "@/lib/seo/landings";
import { siteConfig } from "@/lib/config/site";
import { availability, type Product } from "@/lib/types/product";
import { formatPrice } from "@/lib/utils/format";
import { batteryLabel, cardSpecLine } from "@/lib/utils/card-facts";
import { generalWhatsappUrl } from "@/lib/services/whatsapp";
import { WhatsappLink } from "@/components/analytics/WhatsappLink";
import { buttonClasses } from "@/components/ui/Button";
import { Icon, WhatsappIcon } from "@/components/ui/Icon";
import { SecondLifeHero, SecondLifeRows, SecondLifeStatement, SecondLifeStory, type SecondLifeItem } from "./SecondLife";

/**
 * A real photo of the laptop, not its flyer: the admin keeps the flyer first,
 * so skip index 0 whenever there is another picture. `nth` picks a later one.
 */
function realPhotos(product: Product): string[] {
  const real = product.images.filter((src, i) => i > 0 && !/flyer/i.test(src));
  return real.length ? real : product.images.slice(0, 1);
}

function photo(product: Product, nth = 0): string | null {
  const real = realPhotos(product);
  return real[nth] ?? real[0] ?? null;
}

function toItem(product: Product, nth = 0): SecondLifeItem | null {
  const src = photo(product, nth);
  if (!src) return null;
  return {
    slug: product.slug,
    name: product.name,
    photo: src,
    photoAlt: `Foto real: ${product.name}`,
    spec: cardSpecLine(product),
    battery: batteryLabel(product),
    price: formatPrice(product.price, product.currency),
  };
}

const notNull = <T,>(value: T | null): value is T => value !== null;

/** Animated top of /laptops-de-segunda: hero, pinned story, statement and photo rows. */
export function SecondLifeSections({ landing, products, minPrice }: { landing: Landing; products: Product[]; minPrice: number | null }) {
  const forSale = products.filter((p) => availability(p) !== "sold-out" && p.images.length > 1);
  const inStock = products.filter((p) => availability(p) === "in-stock").length;
  const pool = forSale.length >= 3 ? forSale : products.filter((p) => p.images.length);

  const hero = pool.slice(0, 3).map((p) => toItem(p)).filter(notNull);
  // The story: the laptop chosen in the landing config, one photo per step.
  const chosen = landing.story ? products.find((p) => p.slug === landing.story?.slug) : undefined;
  const storyProduct = chosen ?? pool[3] ?? pool[0];
  const storyReal = storyProduct ? realPhotos(storyProduct) : [];
  const storyPhotos = chosen && landing.story
    ? landing.story.photos.map((n) => storyReal[n] ?? storyReal[0]).filter(Boolean)
    : [storyReal[1] ?? storyReal[0]].filter(Boolean);
  const rows = [
    pool.slice(0, 8).map((p) => toItem(p, 1)).filter(notNull),
    [...pool].reverse().slice(0, 8).map((p) => toItem(p, 0)).filter(notNull),
  ].filter((row) => row.length >= 3);

  const warranty = `${siteConfig.warranty.months} meses de garantía`;
  const steps = [
    ...siteConfig.about.process,
    { title: "Lista para su segunda vida", body: `Se publica con fotos reales del equipo exacto que recibirás y con ${warranty}.` },
  ];
  const stats = [
    minPrice ? { value: formatPrice(minPrice), label: "desde" } : null,
    inStock ? { value: String(inStock), label: inStock === 1 ? "lista hoy" : "listas hoy" } : null,
    { value: `${siteConfig.warranty.months} meses`, label: "de garantía" },
  ].filter(notNull);

  return (
    <>
      <SecondLifeHero items={hero}>
        <nav aria-label="Ruta de navegación" className="text-sm text-on-surface-variant">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="transition-colors hover:text-on-background">Inicio</Link></li>
            <li aria-hidden><Icon name="chevron-right" className="text-base" /></li>
            <li><Link href="/laptops" className="transition-colors hover:text-on-background">Laptops</Link></li>
            <li aria-hidden><Icon name="chevron-right" className="text-base" /></li>
            <li aria-current="page" className="font-semibold text-on-background">{landing.h1}</li>
          </ol>
        </nav>
        <p className="sl-eyebrow mt-7">Seminuevas · Revisadas por técnicos</p>
        <h1 className="mt-4 text-[2.7rem] font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-[4.6rem] wide:text-[6rem]">
          Laptops de segunda <span className="sl-grad">con segunda vida</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-surface-variant md:text-xl wide:max-w-[44rem] wide:text-[1.4rem]">{landing.lead ?? landing.intro[0]}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#laptops" className={buttonClasses({ variant: "primary", size: "lg", className: "min-h-14" })}>
            Ver laptops <Icon name="arrow" />
          </a>
          <WhatsappLink
            href={generalWhatsappUrl(`Hola REVOLT, estoy buscando ${landing.h1.toLowerCase()}.`)}
            source={`landing_${landing.slug}_hero`}
            className="inline-flex min-h-14 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-8 text-sm font-bold text-white transition-[background-color,border-color] duration-150 hover:border-white/30 hover:bg-white/10"
          >
            <WhatsappIcon className="text-lg" /> WhatsApp
          </WhatsappLink>
        </div>
        <dl className="mt-9 flex flex-wrap gap-x-9 gap-y-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{stat.label}</dt>
              <dd className="font-display text-3xl font-black text-primary wide:text-[2.6rem]">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </SecondLifeHero>

      {storyProduct && storyPhotos.length ? (
        <SecondLifeStory steps={steps} photos={storyPhotos} photoAlt={`Foto real: ${storyProduct.name}`} warranty={warranty} />
      ) : null}

      <SecondLifeStatement
        lines={[
          { text: "Rinde como nueva." },
          { text: "Cuesta mucho menos." },
          { text: "Y le das una" },
          { text: "segunda vida.", accent: true },
        ]}
      />

      {rows.length ? <SecondLifeRows rows={rows} /> : null}
    </>
  );
}
