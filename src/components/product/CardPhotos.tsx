"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils/cn";

/**
 * Fotos de la tarjeta del catálogo: se deslizan con el dedo (scroll-snap) y,
 * en computadora, con flechas al pasar el mouse. Cada foto lleva a la ficha.
 * Va por encima del enlace que cubre la tarjeta (z-10) para que el deslizado
 * no se convierta en un toque sobre la tarjeta.
 */
export function CardPhotos({
  images,
  href,
  alt,
  sizes,
  className,
}: {
  images: string[];
  href: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = images.length;

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  const goTo = (e: MouseEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    const el = trackRef.current;
    if (!el) return;
    const next = (index + total) % total;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={cn("relative z-10", className)}>
      <div
        ref={trackRef}
        onScroll={total > 1 ? onScroll : undefined}
        className="scrollbar-none flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {images.map((image, index) => (
          <Link
            key={`${image}-${index}`}
            href={href}
            tabIndex={index === 0 ? undefined : -1}
            aria-hidden={index === 0 ? undefined : true}
            className="relative block h-full w-full shrink-0 snap-center"
          >
            <SafeImage
              src={image}
              alt={index === 0 ? alt : ""}
              fill
              sizes={sizes}
              priority={false}
              className="object-cover transition-transform duration-500 ease-out-strong group-hover:scale-[1.03]"
            />
          </Link>
        ))}
      </div>

      {total > 1 ? (
        <>
          <button
            type="button"
            onClick={(e) => goTo(e, active - 1)}
            aria-label="Foto anterior"
            className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:flex"
          >
            <Icon name="chevron-right" className="rotate-180 text-xl" />
          </button>
          <button
            type="button"
            onClick={(e) => goTo(e, active + 1)}
            aria-label="Foto siguiente"
            className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:flex"
          >
            <Icon name="chevron-right" className="text-xl" />
          </button>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center gap-1.5">
            {images.map((image, index) => (
              <span
                key={`${image}-dot-${index}`}
                className={cn(
                  "h-1.5 rounded-full bg-white/50 shadow-[0_0_4px_rgb(0_0_0/0.6)] transition-[width,background-color] duration-200",
                  index === active ? "w-5 bg-primary" : "w-1.5",
                )}
              />
            ))}
          </div>
          <p className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-white backdrop-blur-md">
            {active + 1} / {total}
          </p>
        </>
      ) : null}
    </div>
  );
}
