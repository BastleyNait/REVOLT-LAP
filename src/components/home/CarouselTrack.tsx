"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils/cn";

const AUTOPLAY_MS = 5000;
/** After the visitor touches the carousel, autoplay stays quiet for this long. */
const IDLE_MS = 9000;

/**
 * Scroll-snap carousel (native swipe/trackpad scrolling) with prev/next
 * buttons, dots and a gentle autoplay. The slides are server-rendered and come
 * in as `slides`; this component only owns the scrolling behaviour.
 * Autoplay is off for `prefers-reduced-motion`, and pauses on hover/focus, after
 * any touch, in background tabs and while the carousel is off-screen.
 */
export function CarouselTrack({
  slides,
  label,
  heading,
  itemLabel = "la laptop",
}: {
  slides: ReactNode[];
  label: string;
  heading: ReactNode;
  /** Used in the dots' labels: "Ir a {itemLabel} 2". */
  itemLabel?: string;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const hovered = useRef(false);
  const visible = useRef(true);
  const lastTouch = useRef(0);
  /** Pause button (WCAG 2.2.2): autoplay stays off until the visitor resumes it. */
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [autoplay, setAutoplay] = useState(false);
  const count = slides.length;

  const goTo = useCallback((next: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: next * track.clientWidth, behavior: reduce ? "auto" : behavior });
  }, []);

  // Keep `index` in sync with native scrolling (swipe, trackpad, keyboard).
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
        if (next === indexRef.current) return;
        indexRef.current = next;
        setIndex(next);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Autoplay.
  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAutoplay(true);
    const root = rootRef.current;
    const observer = root ? new IntersectionObserver(([entry]) => (visible.current = entry.isIntersecting)) : null;
    if (root) observer?.observe(root);

    const timer = setInterval(() => {
      if (pausedRef.current || hovered.current || !visible.current || document.hidden) return;
      if (Date.now() - lastTouch.current < IDLE_MS) return;
      goTo((indexRef.current + 1) % count);
    }, AUTOPLAY_MS);

    return () => {
      clearInterval(timer);
      observer?.disconnect();
    };
  }, [count, goTo]);

  const markTouched = () => {
    lastTouch.current = Date.now();
  };
  const step = (delta: number) => {
    markTouched();
    goTo((index + delta + count) % count);
  };

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hovered.current = true;
      }}
      onPointerLeave={() => (hovered.current = false)}
      onFocus={() => (hovered.current = true)}
      onBlur={() => (hovered.current = false)}
      onTouchStart={markTouched}
      className="relative isolate p-3"
    >
      {/* Panel without edges: a dark tint plus a green glow, both fading out on
          every side (mask), so the carousel melts into the hero background. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-10 -z-10 [background:linear-gradient(160deg,rgb(18_180_128/0.1),transparent_55%),rgb(2_12_8/0.88)] [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent),linear-gradient(180deg,transparent,#000_12%,#000_84%,transparent)] [mask-composite:intersect] [-webkit-mask-composite:source-in]"
      />
      <div className="mb-2 flex items-center justify-between gap-3 px-2 pt-1">
        {heading}
        {count > 1 ? (
          <div className="flex items-center gap-1">
            {autoplay ? (
              <button
                type="button"
                aria-label={paused ? "Reanudar el carrusel" : "Pausar el carrusel"}
                aria-pressed={paused}
                onClick={() => {
                  pausedRef.current = !paused;
                  setPaused(!paused);
                }}
                className="grid size-9 cursor-pointer place-items-center rounded-full text-white/70 transition-[transform,background-color] duration-150 ease-out-strong hover:bg-white/[0.08] hover:text-white active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <Icon name={paused ? "play" : "pause"} className="text-sm" />
              </button>
            ) : null}
            <button
              type="button"
              aria-label="Anterior"
              onClick={() => step(-1)}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/[0.06] text-white/80 transition-[transform,background-color] duration-150 ease-out-strong hover:bg-white/[0.12] active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <Icon name="chevron-left" />
            </button>
            <button
              type="button"
              aria-label="Siguiente"
              onClick={() => step(1)}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/[0.06] text-white/80 transition-[transform,background-color] duration-150 ease-out-strong hover:bg-white/[0.12] active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <Icon name="chevron-right" />
            </button>
          </div>
        ) : null}
      </div>

      <ul
        ref={trackRef}
        aria-live="off"
        className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [touch-action:pan-x_pan-y_pinch-zoom]"
      >
        {slides.map((slide, i) => (
          <li
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${count}`}
            className="w-full shrink-0 snap-center snap-always"
          >
            {slide}
          </li>
        ))}
      </ul>

      {count > 1 ? (
        <div className="mt-2 flex justify-center">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir a ${itemLabel} ${i + 1}`}
              aria-current={i === index}
              onClick={() => {
                markTouched();
                goTo(i);
              }}
              className="grid h-6 w-6 cursor-pointer place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out-strong",
                  i === index ? "w-5 bg-primary" : "w-1.5 bg-white/50 hover:bg-white/70",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
