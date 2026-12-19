"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Fotos de una tarjeta del catálogo como carrusel: se desliza con el dedo
 * (scroll-snap nativo, sin librerías) y en PC con flechas al pasar el mouse.
 * Solo la primera foto se carga con la página; las demás se montan recién
 * cuando el cliente toca la tarjeta o pasa el mouse, así el inicio no pesa más.
 * Tocar una foto abre la ficha, igual que el resto de la tarjeta.
 */
export function CardCarousel({
  href,
  label,
  slides,
  className,
  dotsClassName,
}: {
  href: string;
  /** Nombre del equipo, para las flechas. */
  label: string;
  slides: ReactNode[];
  className?: string;
  dotsClassName?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [armed, setArmed] = useState(false);
  const arm = () => setArmed(true);
  const count = slides.length;

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: to * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div
      onPointerEnter={arm}
      onTouchStart={arm}
      onFocus={arm}
      className={cn("group/carousel relative z-10", className)}
    >
      <div
        ref={track}
        onScroll={(event) => {
          const el = event.currentTarget;
          arm();
          setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
        className="scrollbar-none flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((slide, i) => (
          <Link
            key={i}
            href={href}
            tabIndex={-1}
            aria-hidden
            className="relative h-full w-full shrink-0 snap-start snap-always"
          >
            {i === 0 || armed ? slide : null}
          </Link>
        ))}
      </div>

      {count > 1 ? (
        <>
          <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 flex justify-center gap-1", dotsClassName ?? "bottom-2")}>
            {slides.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full shadow-[0_0_4px_rgb(0_0_0/0.6)] transition-[width,background-color] duration-200",
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/50",
                )}
              />
            ))}
          </span>
          <button
            type="button"
            aria-label={`Foto anterior de ${label}`}
            onClick={() => go(Math.max(index - 1, 0))}
            disabled={index === 0}
            className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity duration-150 hover:bg-black/80 focus-visible:opacity-100 disabled:!opacity-0 group-hover/carousel:opacity-100 [@media(hover:hover)]:grid"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={`Foto siguiente de ${label}`}
            onClick={() => go(Math.min(index + 1, count - 1))}
            disabled={index === count - 1}
            className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity duration-150 hover:bg-black/80 focus-visible:opacity-100 disabled:!opacity-0 group-hover/carousel:opacity-100 [@media(hover:hover)]:grid"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </>
      ) : null}
    </div>
  );
}
