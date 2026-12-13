"use client";

import { useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";
import type { PublicReview } from "@/lib/repositories/reviews";
import { cn } from "@/lib/utils/cn";

const INTERVAL_MS = 4500;

/**
 * Carrusel en bucle de opiniones: cada pocos segundos pasa a la siguiente con
 * un fundido y un pequeño deslizamiento. Todas ocupan la misma celda, así la
 * tarjeta no cambia de alto. Se pausa con la pestaña oculta.
 */
export function ReviewRotator({ items, countLabel }: { items: PublicReview[]; countLabel: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % items.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [items.length]);

  return (
    <span className="grid min-w-0 flex-1 border-l border-white/10 pl-4" aria-live="off">
      {items.map((review, i) => (
        <span
          key={review.id}
          aria-hidden={i !== index}
          className={cn(
            "review-rot col-start-1 row-start-1 flex min-w-0 flex-col justify-center",
            i === index ? "review-rot--in" : "review-rot--out",
          )}
        >
          <span className="line-clamp-2 text-sm leading-snug text-on-surface">“{review.comment}”</span>
          <span className="mt-1.5 flex items-center gap-1 text-xs text-on-surface-variant">
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
            <span className="truncate">
              {review.author}
              {review.city ? ` · ${review.city}` : ""}
            </span>
            <span className="ml-auto shrink-0 font-semibold text-primary">{countLabel}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
