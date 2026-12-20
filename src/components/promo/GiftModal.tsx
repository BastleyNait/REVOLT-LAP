"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

/** Once per visit: closing it on one laptop keeps it closed on the others. */
const STORAGE_KEY = "promo-xiaomi-tag:2026";
/** Let the product page settle before the promo comes in. */
const OPEN_DELAY_MS = 1200;
/** Must match the exit transition below. */
const EXIT_MS = 380;

type Phase = "hidden" | "entering" | "open" | "leaving";

/**
 * Promoción por Navidad (Xiaomi Tag de regalo), shown as a modal on the home
 * page (desktop). Drawn in code: real text and button, the Xiaomi Tag photo
 * floating over "tracking" waves, warm gold light and a few sparkles.
 *
 * Motion: the backdrop fades and blurs in while the banner rises and scales
 * from 0.94 with a soft overshoot (transform/opacity only, so it stays on the
 * compositor). It only opens once the image has loaded, so it never pops in
 * half-drawn. Reduced motion: a plain fade.
 */
export function GiftModal() {
  const [phase, setPhase] = useState<Phase>("hidden");
  const [loaded, setLoaded] = useState(false);
  const [due, setDue] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  // Decide on mount whether to show it at all, then wait a moment.
  useEffect(() => {
    // En teléfonos la promo va como franja dentro de la página (la ventana tapaba todo).
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      // sin sessionStorage: se muestra igual
    }
    const timer = window.setTimeout(() => setDue(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Open when both the delay has passed and the banner is ready.
  useEffect(() => {
    if (!due || !loaded || phase !== "hidden") return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    setPhase("entering");
  }, [due, loaded, phase]);

  // Paint once in the "from" state, then switch to "open" so the transition runs.
  useEffect(() => {
    if (phase !== "entering") return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setPhase("open"));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [phase]);

  const close = useCallback(() => {
    setPhase((current) => (current === "open" || current === "entering" ? "leaving" : current));
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // se cierra igual
    }
  }, []);

  useEffect(() => {
    if (phase !== "leaving") return;
    const timer = window.setTimeout(() => {
      setPhase("hidden");
      setDue(false);
      previousFocus.current?.focus?.();
    }, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // While open: Esc closes, focus stays inside, the page behind does not scroll.
  useEffect(() => {
    if (phase !== "open") return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        const focusable = document.querySelectorAll<HTMLElement>("#promo-regalo a, #promo-regalo button");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, close]);

  const visible = phase === "open";
  const mounted = phase !== "hidden";

  return (
    <>
      <div
        id="promo-regalo"
        role="dialog"
        aria-modal="true"
        aria-label="Promoción por Navidad: tu laptop viene con un Xiaomi Tag de regalo"
        aria-hidden={!mounted}
        inert={!mounted}
        className="fixed inset-0 z-[60] grid place-items-center p-4 sm:p-8"
        style={{ pointerEvents: mounted ? "auto" : "none", visibility: mounted ? "visible" : "hidden" }}
      >
        {/* Backdrop */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={close}
          className="promo-backdrop absolute inset-0 cursor-default bg-black/70"
          data-visible={visible}
        />

        {/* Card, drawn in code (no flat banner image): real text, the real
            Xiaomi Tag photo, and CSS light/motion. */}
        <div className="promo-card relative w-full max-w-[56rem]" data-visible={visible}>
          <div className="gift relative grid overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#050a08] shadow-[0_40px_100px_-30px_rgb(0_0_0/0.95),0_0_0_1px_rgb(18_180_128/0.18)] md:grid-cols-[1.15fr_0.85fr]">
            {/* Ambient light: brand green from the left, warm candle-gold behind the gift. */}
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_0%_0%,rgb(18_180_128/0.22),transparent_70%),radial-gradient(ellipse_45%_60%_at_82%_70%,rgb(243_185_77/0.16),transparent_70%)]" />
            <span aria-hidden className="gift__grain pointer-events-none absolute inset-0 opacity-[0.07]" />

            {/* Copy */}
            <div className="relative z-10 flex flex-col p-9 lg:p-11">
              <p className="gift__in flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-[#f3c76b]" style={{ "--d": "60ms" } as React.CSSProperties}>
                <span aria-hidden className="text-base leading-none">✦</span> Navidad en REVOLT
              </p>

              <h2 className="gift__in mt-5 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-white lg:text-[3.1rem]" style={{ "--d": "120ms" } as React.CSSProperties}>
                Tu laptop llega
                <br />
                con un{" "}
                <span className="bg-[linear-gradient(100deg,#5ff2b8,#12b480_55%,#f3c76b)] bg-clip-text text-transparent">regalo</span>
              </h2>

              <p className="gift__in mt-4 max-w-[26rem] text-[1.0625rem] leading-relaxed text-white/70" style={{ "--d": "180ms" } as React.CSSProperties}>
                Un <strong className="font-semibold text-white">Xiaomi Tag</strong> para ubicar tu laptop, mochila o llaves desde el celular.
              </p>

              <ul className="gift__in mt-6 space-y-2.5 text-sm text-white/80" style={{ "--d": "240ms" } as React.CSSProperties}>
                {["Con todas las laptops, en stock y en preventa", "Gratis con cada compra, sin costo extra", "Envío gratis a todo el Perú · 6 meses de garantía"].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-[0.3rem] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary/20 text-[0.625rem] text-primary">✓</span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="gift__in mt-8 flex flex-wrap items-center gap-4" style={{ "--d": "300ms" } as React.CSSProperties}>
                <a
                  href="/#laptops"
                  onClick={close}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 text-base font-bold text-on-primary shadow-[0_10px_30px_-8px_rgb(18_180_128/0.7)] transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Elegir mi laptop
                  <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                </a>
                <span className="text-xs text-white/45">Promoción por Navidad</span>
              </div>
            </div>

            {/* Gift stage */}
            <div aria-hidden className="relative min-h-[22rem] overflow-hidden">
              <span className="gift__sparkle left-[18%] top-[16%]" style={{ "--d": "0s" } as React.CSSProperties} />
              <span className="gift__sparkle right-[16%] top-[28%]" style={{ "--d": "1.2s" } as React.CSSProperties} />
              <span className="gift__sparkle left-[26%] bottom-[22%]" style={{ "--d": "2.1s" } as React.CSSProperties} />
              <span className="gift__sparkle right-[24%] bottom-[14%]" style={{ "--d": "0.7s" } as React.CSSProperties} />

              <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
                {/* "Tracking" waves */}
                <span className="gift__wave" style={{ "--d": "0s" } as React.CSSProperties} />
                <span className="gift__wave" style={{ "--d": "1.1s" } as React.CSSProperties} />
                <span className="gift__wave" style={{ "--d": "2.2s" } as React.CSSProperties} />
                <span className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(243_199_107/0.28),transparent_65%)]" />

                <div className="gift__float relative h-44 w-[7.4rem]">
                  <Image
                    src="/promo/xiaomi-tag.webp"
                    alt=""
                    fill
                    sizes="120px"
                    priority={false}
                    onLoad={() => setLoaded(true)}
                    className="object-contain drop-shadow-[0_24px_30px_rgb(0_0_0/0.7)]"
                    draggable={false}
                  />
                </div>
                {/* Ground shadow */}
                <span className="gift__shadow absolute -bottom-7 left-1/2 h-3 w-24 -translate-x-1/2 rounded-[50%] bg-black/70 blur-md" />
              </div>

              {/* Tiny "found it" chip, like the phone app would show. */}
              <div className="gift__chip absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.06] py-2 pl-2.5 pr-4 text-xs text-white/85 backdrop-blur-md">
                <span className="relative grid h-6 w-6 place-items-center rounded-full bg-primary/20">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/30 motion-reduce:animate-none" />
                </span>
                <span>
                  <strong className="font-semibold text-white">Mi laptop</strong> · a 2 m
                </span>
              </div>

              <span className="gift__ribbon absolute right-6 top-6 rotate-[8deg] rounded-full bg-[#f3c76b] px-3.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-[#2a1d05] shadow-[0_8px_20px_-6px_rgb(243_199_107/0.7)]">
                Gratis
              </span>
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Cerrar promoción"
            className="absolute -right-2 -top-2 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-[#0b100e] text-white shadow-[0_8px_20px_rgb(0_0_0/0.6)] transition-[transform,background-color] duration-150 hover:scale-105 hover:bg-[#16201c] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:-right-3 sm:-top-3 sm:h-11 sm:w-11"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}
