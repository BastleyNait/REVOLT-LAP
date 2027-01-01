"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { giftLeftLabel } from "@/lib/promo-gift";

/** Once per visit: closing it on one laptop keeps it closed on the others. */
const STORAGE_KEY = "promo-xiaomi-tag:2026";
/** Let the product page settle before the promo comes in. */
const OPEN_DELAY_MS = 1200;
/** Must match the exit transition below. */
const EXIT_MS = 380;

type Phase = "hidden" | "entering" | "open" | "leaving";

/**
 * Promoción por Navidad (Xiaomi Tag de regalo), shown as a modal on the home
 * page (desktop). Drawn in code: a gift box shakes, its lid pops off in a
 * burst of gold light and the real Xiaomi Tag photo rises out of it, under
 * falling snow. Clicking the box plays it again.
 *
 * Motion: the backdrop fades and blurs in while the banner rises and scales
 * from 0.94 with a soft overshoot (transform/opacity only, so it stays on the
 * compositor). It only opens once the image has loaded, so it never pops in
 * half-drawn. Reduced motion: a plain fade.
 */
export function GiftModal({ left }: { left: number | null }) {
  const [phase, setPhase] = useState<Phase>("hidden");
  const [loaded, setLoaded] = useState(false);
  const [due, setDue] = useState(false);
  const [replay, setReplay] = useState(0);
  const [countdown, setCountdown] = useState<string | null>(null);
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

  useEffect(() => {
    setCountdown(christmasCountdown(new Date()));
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

        {/* Card drawn in code: a gift box that shakes, pops its lid and
            releases the real Xiaomi Tag photo, under falling snow. */}
        <div className="promo-card relative w-full max-w-[60rem]" data-visible={visible}>
          <div className="rounded-[1.9rem] bg-[linear-gradient(135deg,rgb(243_199_107/0.55),rgb(18_180_128/0.25)_35%,rgb(255_255_255/0.06)_60%,rgb(243_199_107/0.45))] p-px shadow-[0_50px_120px_-30px_rgb(0_0_0/0.95),0_0_80px_-20px_rgb(243_185_77/0.35)]">
            <div className="gift relative grid min-h-[32rem] overflow-hidden rounded-[calc(1.9rem-1px)] bg-[#03100b] md:grid-cols-[1.08fr_0.92fr]">
              <span aria-hidden className="gift__aurora pointer-events-none absolute -inset-[20%]" />
              <span aria-hidden className="gift__grain pointer-events-none absolute inset-0 opacity-[0.06]" />
              <Snow />

              {/* Copy */}
              <div className="relative z-10 flex flex-col justify-center p-10 lg:p-12">
                <p className="gift__in inline-flex w-fit items-center gap-2 rounded-full border border-[#f3c76b]/35 bg-[#f3c76b]/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#f6d48a]" style={{ "--d": "80ms" } as React.CSSProperties}>
                  <span aria-hidden>✦</span> {countdown ?? giftLeftLabel(left)}
                </p>

                <h2 className="gift__in mt-6 font-display text-[2.9rem] font-extrabold leading-[0.98] tracking-tight text-white lg:text-[3.6rem]" style={{ "--d": "160ms" } as React.CSSProperties}>
                  Esta Navidad,
                  <br />
                  tu laptop trae
                  <br />
                  <span className="gift__shimmer">un regalo</span>
                </h2>

                <p className="gift__in mt-5 max-w-[25rem] text-[1.0625rem] leading-relaxed text-white/70" style={{ "--d": "240ms" } as React.CSSProperties}>
                  Un <strong className="font-semibold text-white">Xiaomi Tag</strong> para encontrar tu laptop, mochila o llaves desde el celular. Gratis con cada compra, hasta agotar stock.
                </p>

                <ul className="gift__in mt-6 flex max-w-[27rem] flex-wrap gap-2" style={{ "--d": "320ms" } as React.CSSProperties}>
                  {["En stock y preventa", "Sin costo extra", siteConfig.shipping.free ? "Envío gratis" : "Envíos a todo el Perú", "6 meses de garantía"].map((item) => (
                    <li key={item} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/80">
                      <span aria-hidden className="mr-1.5 text-primary">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="gift__in mt-8" style={{ "--d": "400ms" } as React.CSSProperties}>
                  <a
                    href="/#laptops"
                    onClick={close}
                    className="gift__cta group relative inline-flex min-h-[3.25rem] items-center gap-2.5 overflow-hidden rounded-full bg-primary px-8 text-[1.0625rem] font-bold text-on-primary shadow-[0_14px_34px_-10px_rgb(18_180_128/0.8)] transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    Elegir mi laptop
                    <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </a>
                </div>
              </div>

              {/* Gift stage — click to open it again. */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => setReplay((n) => n + 1)}
                className="relative hidden cursor-pointer md:block"
              >
                <GiftBox key={replay} onImageLoad={() => setLoaded(true)} />
              </button>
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

/** "Faltan 5 días para Navidad" (Lima time), or null outside the season. */
function christmasCountdown(now: Date): string | null {
  const lima = new Date(now.toLocaleString("en-US", { timeZone: "America/Lima" }));
  const today = new Date(lima.getFullYear(), lima.getMonth(), lima.getDate());
  const christmas = new Date(lima.getFullYear(), 11, 25);
  const days = Math.round((christmas.getTime() - today.getTime()) / 86_400_000);
  if (days === 0) return "¡Feliz Navidad!";
  if (days === 1) return "Mañana es Navidad";
  if (days > 1 && days <= 45) return `Faltan ${days} días para Navidad`;
  return null;
}

/** Deterministic flakes (same on every render, no hydration surprises). */
const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    size: 2 + Math.round(r(2) * 3),
    duration: `${(7 + r(3) * 7).toFixed(2)}s`,
    delay: `${(-r(4) * 14).toFixed(2)}s`,
    drift: `${Math.round((r(5) - 0.5) * 60)}px`,
    opacity: (0.25 + r(6) * 0.55).toFixed(2),
  };
});

function Snow() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      {FLAKES.map((flake, i) => (
        <span
          key={i}
          className="gift__flake"
          style={
            {
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              "--drift": flake.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

const BURST = Array.from({ length: 12 }, (_, i) => i * 30);

function GiftBox({ onImageLoad }: { onImageLoad: () => void }) {
  return (
    <span className="absolute inset-0 flex items-end justify-center pb-[4.5rem]">
      <span className="relative h-[19rem] w-[15rem]">
        {/* Light that escapes when the lid pops. */}
        <span className="gift__rays absolute left-1/2 top-[24%] h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        <span className="gift__glow absolute left-1/2 top-[26%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_221_150/0.55),rgb(243_185_77/0.15)_45%,transparent_70%)]" />
        {BURST.map((angle) => (
          <span key={angle} className="gift__spark absolute left-1/2 top-[50%]" style={{ "--a": `${angle}deg` } as React.CSSProperties} />
        ))}

        {/* The Tag rises out of the box (it starts hidden behind the box front). */}
        <span className="gift__rise absolute left-1/2 top-[30%] z-10 -ml-[4rem] h-[11.8rem] w-[8rem]">
          <span className="gift__float relative block h-full w-full">
            <Image
              src="/promo/xiaomi-tag.webp"
              alt=""
              fill
              sizes="128px"
              onLoad={onImageLoad}
              className="object-contain drop-shadow-[0_26px_30px_rgb(0_0_0/0.75)]"
              draggable={false}
            />
          </span>
        </span>

        {/* Box */}
        <span className="gift__box absolute bottom-0 left-1/2 z-20 h-[8.5rem] w-[11.5rem] -translate-x-1/2">
          <span className="absolute inset-0 rounded-b-[0.9rem] rounded-t-sm bg-[linear-gradient(160deg,#18b583,#0b7a56_45%,#064a35)] shadow-[inset_0_-16px_30px_rgb(0_0_0/0.35),inset_0_2px_0_rgb(255_255_255/0.15)]" />
          <span className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-[linear-gradient(90deg,#c98d2b,#ffe08f_45%,#d99a35)]" />
          <span className="absolute left-3 top-3 h-12 w-9 rounded-full bg-white/10 blur-[1px]" />
        </span>

        {/* Lid + bow */}
        <span className="gift__lid absolute bottom-[8.1rem] left-1/2 z-30 h-11 w-[12.75rem] -ml-[6.375rem]">
          <span className="absolute inset-0 rounded-[0.6rem] bg-[linear-gradient(170deg,#22c792,#0e8a61_55%,#08603f)] shadow-[0_10px_18px_-6px_rgb(0_0_0/0.6),inset_0_2px_0_rgb(255_255_255/0.2)]" />
          <span className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-[linear-gradient(90deg,#c98d2b,#ffe08f_45%,#d99a35)]" />
          <span className="absolute -top-9 left-1/2 h-10 w-12 -translate-x-[95%] rotate-[-28deg] rounded-[50%_50%_40%_60%] border-[7px] border-[#f1bd55] bg-transparent shadow-[0_4px_10px_rgb(0_0_0/0.35)]" />
          <span className="absolute -top-9 left-1/2 h-10 w-12 -translate-x-[5%] rotate-[28deg] rounded-[50%_50%_60%_40%] border-[7px] border-[#f1bd55] bg-transparent shadow-[0_4px_10px_rgb(0_0_0/0.35)]" />
          <span className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffe7a6,#d99a35)] shadow-[0_2px_6px_rgb(0_0_0/0.4)]" />
        </span>

        <span className="gift__badge absolute -right-3 top-[2%] z-40 rotate-[10deg] rounded-full bg-[linear-gradient(135deg,#ffe08f,#f3b94d)] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#2a1d05] shadow-[0_10px_24px_-6px_rgb(243_185_77/0.8)]">
          Gratis
        </span>

        {/* Floor shadow */}
        <span className="absolute -bottom-3 left-1/2 h-5 w-52 -translate-x-1/2 rounded-[50%] bg-black/60 blur-md" />
      </span>
    </span>
  );
}
