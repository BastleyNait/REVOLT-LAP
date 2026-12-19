"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Fotos de una tarjeta del catálogo como carrusel automático: avanza solo
 * mientras la tarjeta está en pantalla, se pausa al pasar el mouse (y ahí
 * aparecen las flechas) o al tocarla, y también se desliza con el dedo.
 * Con la página solo se carga la primera foto; cada siguiente se pide recién
 * un momento antes de mostrarse, y solo en las tarjetas visibles.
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
  const count = slides.length;
  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: to * el.clientWidth, behavior: "smooth" });
  };

  /** Cuántas fotos están montadas (las demás aún no se descargan). */
  const [mounted, setMounted] = useState(1);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const resume = useRef<ReturnType<typeof setTimeout>>(undefined);
  const arm = () => setMounted(count);

  // Solo corre mientras la tarjeta se ve en pantalla.
  useEffect(() => {
    const el = track.current;
    if (!el || count < 2) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  // Precarga solo la siguiente foto a la que se va a mostrar.
  useEffect(() => {
    if (visible) setMounted((m) => Math.max(m, Math.min(index + 2, count)));
  }, [visible, index, count]);

  useEffect(() => {
    if (!visible || paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Un pequeño desfase por tarjeta para que no cambien todas a la vez.
    const delay = 3200 + Math.round(Math.random() * 1200);
    const timer = setTimeout(() => go((index + 1) % count), delay);
    return () => clearTimeout(timer);
  }, [visible, paused, index, count]);

  useEffect(() => () => clearTimeout(resume.current), []);

  /** Al tocar en el celular se pausa un rato y luego sigue solo. */
  const pauseForTouch = () => {
    arm();
    setPaused(true);
    clearTimeout(resume.current);
    resume.current = setTimeout(() => setPaused(false), 6000);
  };

  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          arm();
          setPaused(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPaused(false);
      }}
      onTouchStart={pauseForTouch}
      onFocus={() => {
        arm();
        setPaused(true);
      }}
      onBlur={() => setPaused(false)}
      className={cn("group/carousel relative z-10", className)}
    >
      <div
        ref={track}
        onScroll={(event) => {
          const el = event.currentTarget;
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
            {i < mounted ? slide : null}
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
