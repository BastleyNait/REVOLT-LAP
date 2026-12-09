import Image from "next/image";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import type { ReviewSummary } from "@/lib/repositories/reviews";
import { Icon } from "@/components/ui/Icon";
import { Stars } from "./Stars";
import { shipmentForReview } from "@/lib/reviews/shipment-match";
import { cn } from "@/lib/utils/cn";

const date = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Lima" }).format(new Date(iso));

/** Average + count, e.g. "4.9 ★★★★★ · 12 opiniones verificadas". */
export function ReviewsSummary({ summary }: { summary: ReviewSummary }) {
  return (
    <div className="flex items-center gap-4">
      <span className="font-display text-5xl font-extrabold leading-none tracking-tight">{summary.average.toFixed(1)}</span>
      <span>
        <Stars value={summary.average} />
        <span className="mt-1 block text-sm text-on-surface-variant">
          {summary.count} {summary.count === 1 ? "opinión verificada" : "opiniones verificadas"}
        </span>
      </span>
    </div>
  );
}

/**
 * `carousel`: on phones the cards become a horizontal swipe row (the next card
 * peeks in) instead of a tall stack; from `sm` up it is the same grid.
 */
export function ReviewCards({
  summary,
  limit,
  carousel = false,
  fourUp = true,
}: {
  summary: ReviewSummary;
  limit?: number;
  carousel?: boolean;
  /** Four per row on wide screens; off where only three are shown. */
  fourUp?: boolean;
}) {
  const items = limit ? summary.items.slice(0, limit) : summary.items;
  return (
    <ul
      // Scrollable on phones: give the focusable list a name (WCAG 4.1.2).
      {...(carousel ? { tabIndex: 0, "aria-label": "Opiniones de clientes" } : {})}
      className={cn(
        carousel
          ? "scrollbar-none -mx-4 flex snap-x rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
          : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        fourUp && "wide:grid-cols-4",
      )}
    >
      {items.map((review) => {
        const shipment = shipmentForReview(review);
        const photo = shipment?.photos[0];
        return (
        <li
          key={review.id}
          className={carousel ? "glass flex w-[84%] shrink-0 snap-start flex-col rounded-3xl p-5 sm:w-auto sm:p-6" : "glass flex flex-col rounded-3xl p-6"}
        >
          <div className="flex items-start justify-between gap-3">
            <Stars value={review.rating} size="sm" />
            {shipment && photo ? (
              // Their real shipment (photos already covered): the strongest proof a review can carry.
              <Link
                href={`/nuestros-envios#${shipment.id}`}
                className="group/photo relative -mr-1 -mt-1 block h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/15 transition-[box-shadow] hover:ring-primary/60 md:h-20 md:w-20"
                aria-label={`Ver el envío de ${review.author} a ${shipment.city}`}
              >
                <Image src={photo.src} alt="" fill sizes="80px" className="object-cover transition-transform duration-300 group-hover/photo:scale-105" style={photo.focus ? { objectPosition: photo.focus } : undefined} />
                <span className="absolute inset-x-0 bottom-0 bg-black/65 py-0.5 text-center text-[0.6rem] font-bold uppercase tracking-wider text-white">Su envío</span>
              </Link>
            ) : null}
          </div>
          {review.comment ? (
            <p className="mt-4 flex-1 leading-relaxed text-on-surface">“{review.comment}”</p>
          ) : (
            <p className="mt-4 flex-1 text-on-surface-variant">Calificó su compra con {review.rating} de 5 estrellas.</p>
          )}
          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="font-semibold">{review.author}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-on-surface-variant">
              <BadgeCheck className="h-3.5 w-3.5 text-primary" aria-hidden />
              <span className="font-semibold text-primary">Compra verificada</span>
              {review.city ? <span>· {review.city}</span> : null}
              <span>· {date(review.date)}</span>
            </p>
            {review.laptop ? <p className="mt-1 line-clamp-1 text-xs text-on-surface-variant">{review.laptop}</p> : null}
          </div>
        </li>
        );
      })}
    </ul>
  );
}

/** Home section: shows only once there is at least one review. */
export function ReviewsSection({ summary }: { summary: ReviewSummary }) {
  if (!summary.count) return null;
  const limit = 6;
  return (
    <section id="opiniones" aria-labelledby="opiniones-title" className="scroll-mt-28 space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 md:gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h2 id="opiniones-title" className="text-[1.75rem] font-extrabold leading-[1.1] md:text-[2.6rem]">
            Lo que dicen nuestros clientes
          </h2>
          <p className="leading-relaxed text-on-surface-variant md:text-lg">
            Solo opinan quienes compraron: cada cliente recibe un código único en su caja.
          </p>
        </div>
        <ReviewsSummary summary={summary} />
      </div>
      <ReviewCards summary={summary} limit={limit} carousel />
      {summary.count > limit ? (
        <Link
          href="/opiniones"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
        >
          Ver las {summary.count} opiniones <Icon name="arrow" />
        </Link>
      ) : null}
    </section>
  );
}

/**
 * Phones only, right under the hero: the latest written review as a one-tap
 * teaser that jumps to the full section (on desktop the section is near).
 */
export function ReviewsTeaser({ summary }: { summary: ReviewSummary }) {
  const review = summary.items.find((item) => item.comment);
  if (!summary.count || !review) return null;
  return (
    <a
      href="#opiniones"
      className="glass flex items-center gap-4 rounded-3xl p-4 transition-colors duration-150 hover:border-primary/40 md:hidden"
    >
      <span className="flex shrink-0 flex-col items-center">
        <span className="font-display text-3xl font-extrabold leading-none tracking-tight">{summary.average.toFixed(1)}</span>
        <Stars value={summary.average} size="sm" />
      </span>
      <span className="min-w-0 flex-1 border-l border-white/10 pl-4">
        <span className="line-clamp-2 text-sm leading-snug text-on-surface">“{review.comment}”</span>
        <span className="mt-1.5 flex items-center gap-1 text-xs text-on-surface-variant">
          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">
            {review.author}
            {review.city ? ` · ${review.city}` : ""}
          </span>
          <span className="ml-auto shrink-0 font-semibold text-primary">
            {summary.count} {summary.count === 1 ? "opinión" : "opiniones"}
          </span>
        </span>
      </span>
    </a>
  );
}
