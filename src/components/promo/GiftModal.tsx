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
 * Promoción por Navidad (Xiaomi Tag de regalo), shown as a modal on the
 * product page. The artwork is the owner's banner; its "Ver laptops" button is
 * baked into the image, so a transparent link sits over it.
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

        {/* Banner */}
        <div className="promo-card relative w-full max-w-[60rem]" data-visible={visible}>
          <div className="relative overflow-hidden rounded-[1.25rem] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9),0_0_0_1px_rgb(18_180_128/0.35),0_0_60px_-10px_rgb(18_180_128/0.35)] sm:rounded-[1.75rem]">
            <Image
              src="/promo/xiaomi-tag-navidad.webp"
              alt="REVOLT, Promoción por Navidad: tu laptop viene con un Xiaomi Tag. Un rastreador para encontrar tu laptop, mochila o llaves desde el celular. Gratis con cada compra, para todas las laptops en stock y en preventa, sin costo extra. Envío gratis a todo el Perú y 6 meses de garantía."
              width={2000}
              height={1125}
              sizes="(min-width: 1024px) 60rem, 94vw"
              loading="eager"
              fetchPriority="low"
              onLoad={() => setLoaded(true)}
              className="block h-auto w-full select-none"
              draggable={false}
            />
            {/* The "Ver laptops" button drawn in the banner. */}
            <a
              href="/#laptops"
              onClick={close}
              aria-label="Ver laptops"
              className="absolute left-[6.2%] top-[81.6%] h-[8.8%] w-[15.1%] rounded-[0.6rem] outline-none ring-white/80 transition-shadow hover:shadow-[0_0_24px_rgb(18_180_128/0.6)] focus-visible:ring-2"
            />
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
