import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/repositories/products";
import { Hero } from "@/components/home/Hero";
import { HowToBuy } from "@/components/home/HowToBuy";
import { ShippingBand } from "@/components/home/ShippingBand";
import { inventoryPhotos } from "@/components/fx/PhotoColumns";
import { AboutTeaser } from "@/components/home/AboutTeaser";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { Catalog } from "@/components/product/Catalog";
import { ReviewsSection, ReviewsTeaser } from "@/components/reviews/ReviewsSection";
import { getPublicReviews } from "@/lib/repositories/reviews";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd, itemListJsonLd } from "@/lib/seo/structured-data";
import { siteConfig } from "@/lib/config/site";
import { landingPath, landings } from "@/lib/seo/landings";
import { Icon } from "@/components/ui/Icon";
import { availability } from "@/lib/types/product";
import { GiftModalSlot } from "@/components/promo/GiftModalSlot";
import { getGiftPromo } from "@/lib/repositories/settings";

// Regenerated on demand when something changes (admin saves, new reviews: see
// revalidatePath calls); this is only a daily safety net. A 60 s window made
// every visited page rewrite its cache every minute (Vercel "ISR Writes").
export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [products, reviews, gift] = await Promise.all([getProducts(), getPublicReviews(6), getGiftPromo()]);
  const minPrice = products.length ? Math.min(...products.map((product) => product.price)) : null;
  // Featured laptops for the hero carousel; sold-out ones are skipped.
  const featured = products.filter((product) => product.isFeatured && availability(product) !== "sold-out").slice(0, 6);

  return (
    <main className="relative flex-1 overflow-x-clip">
      <GiftModalSlot />
      <JsonLd data={[itemListJsonLd(products), faqJsonLd(siteConfig.home.faq)]} />
      <Hero minPrice={minPrice} featured={featured} rating={reviews.count ? { average: reviews.average, count: reviews.count } : null} gift={gift} />

      {/* Teléfonos: la opinión más reciente justo bajo el hero (en desktop la sección completa ya queda cerca). */}
      {reviews.count ? (
        <div className="relative z-[3] px-4 pt-2 md:hidden">
          <ReviewsTeaser summary={reviews} />
        </div>
      ) : null}

      <div className="relative z-[3] mx-auto max-w-[75rem] wide:max-w-[min(92vw,120rem)] space-y-20 px-4 pb-12 pt-8 md:space-y-40 md:px-8 md:pb-28">
        <Catalog products={products}>
          <nav aria-labelledby="busca-por-tipo" className="space-y-3 pt-2">
            <h3 id="busca-por-tipo" className="text-sm font-semibold text-on-surface-variant">Busca por tipo</h3>
            <ul className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              {landings.map((landing) => (
                <li key={landing.slug} className="shrink-0">
                  <Link
                    href={landingPath(landing.slug)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/[0.07] px-4 text-[0.9375rem] font-semibold transition-colors duration-150 hover:text-primary"
                  >
                    {landing.label} <Icon name="chevron-right" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Catalog>

        <ReviewsSection summary={reviews} />
        <HowToBuy />
        <ShippingBand />
        <AboutTeaser photos={inventoryPhotos(products)} />
        <Faq />
        <FinalCta />
      </div>
    </main>
  );
}
