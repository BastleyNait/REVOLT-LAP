"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronDown, Gift, MapPin, PackageCheck, Sparkles, X } from "lucide-react";
import { GIFT_NAME, formatGiftDay, todayInLima } from "@/lib/promo/gift";
import { cn } from "@/lib/utils/cn";

/**
 * Promo navideña (Xiaomi Tag de regalo) como notificación, no como banner:
 *
 * 1. A los pocos segundos de entrar baja una notificación bajo el menú (estilo
 *    push), con un temporizador que se pausa al pasar el mouse o al abrir
 *    "¿Qué incluye?".
 * 2. Al cerrarla (X, deslizarla o cuando termina el tiempo) se guarda en un
 *    botón-regalo pequeño en la esquina inferior izquierda, que la vuelve a
 *    abrir. Así nunca tapa la página, pero el regalo sigue a mano.
 *
 * Una vez por visita (sessionStorage). Se enciende/apaga en
 * /admin/configuracion; fuera de la tienda (admin, envíos) no aparece.
 */

const GIFT_IMAGE = "/promo/xiaomi-tag.webp";
const STORAGE_KEY = "regalo-navidad:2026";
const SHOW_AFTER_MS = 2500;
const AUTO_HIDE_MS = 10000;

type Phase = "idle" | "open" | "closing" | "docked";

export function GiftNotification({ until = null }: { until?: string | null }) {
  const pathname = usePathname() ?? "/";
  // The page may be cached past the end date: check it again in the browser.
  const expired = Boolean(until && typeof window !== "undefined" && todayInLima() > until);
  const hidden = expired || /^\/(admin|envios)(\/|$)/.test(pathname);
  const onProduct = /^\/laptops\/[^/]+/.test(pathname);
  const onHome = pathname === "/";

  const [phase, setPhase] = useState<Phase>("idle");
  const [details, setDetails] = useState(false);
  const [paused, setPaused] = useState(false);
  // true when the visitor opened it from the dock: then it does not auto-hide.
  const [manual, setManual] = useState(false);

  // Si se cerró con un botón (teclado o clic), el foco pasa al botón-regalo
  // en vez de perderse en el <body> cuando la notificación desaparece.
  const focusDock = useRef(false);
  const dockRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (phase === "docked" && focusDock.current) {
      focusDock.current = false;
      dockRef.current?.focus();
    }
  }, [phase]);

  const close = useCallback(() => {
    setPhase((current) => (current === "open" ? "closing" : current));
    try {
      sessionStorage.setItem(STORAGE_KEY, "docked");
    } catch {
      // sin sessionStorage: se guarda en el botón igual
    }
  }, []);

  // First visit: appear after a short delay. Already seen: start in the dock.
  useEffect(() => {
    if (hidden) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === "docked";
    } catch {
      // se muestra igual
    }
    if (seen) {
      setPhase("docked");
      return;
    }
    const show = () => setPhase((current) => (current === "idle" ? "open" : current));
    // Home on a phone: the notification would cover the hero logo and title,
    // so it waits until the visitor scrolls past them.
    if (onHome && window.matchMedia("(max-width: 767px)").matches) {
      let timer = 0;
      const onScroll = () => {
        if (window.scrollY < window.innerHeight * 0.6) return;
        window.removeEventListener("scroll", onScroll);
        timer = window.setTimeout(show, 600);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.clearTimeout(timer);
      };
    }
    const timer = window.setTimeout(show, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [hidden, onHome]);

  // "closing" plays the exit animation, then the gift button pops in.
  useEffect(() => {
    if (phase !== "closing") return;
    const timer = window.setTimeout(() => {
      setPhase("docked");
      setDetails(false);
      setManual(false);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Esc closes it.
  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Solo devolvemos el foco si estaba dentro de la notificación.
      focusDock.current = Boolean(cardRef.current?.contains(document.activeElement));
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, close]);

  const [overHero, setOverHero] = useState(false);
  useEffect(() => {
    if (!onHome || phase !== "docked" || !window.matchMedia("(max-width: 767px)").matches) {
      setOverHero(false);
      return;
    }
    const check = () => setOverHero(window.scrollY < window.innerHeight * 0.6);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [onHome, phase]);

  /* ---------------------------- swipe to dismiss --------------------------- */
  const cardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" || (event.target as HTMLElement).closest("button, a")) return;
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    const card = cardRef.current;
    if (!start || !card || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = Math.min(0, event.clientY - start.y);
    card.style.transition = "none";
    card.style.transform = `translate(${dx}px, ${dy}px)`;
    card.style.opacity = String(1 - Math.min(0.7, (Math.abs(dx) + Math.abs(dy)) / 260));
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    const card = cardRef.current;
    drag.current = null;
    if (!start || !card) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    card.style.transition = "";
    if (Math.abs(dx) > 90 || dy < -45) {
      card.style.transform = `translate(${Math.sign(dx) * Math.min(Math.abs(dx) * 3, 420)}px, ${dy < -45 ? -160 : 0}px)`;
      card.style.opacity = "0";
      window.setTimeout(close, 180);
    } else {
      card.style.transform = "";
      card.style.opacity = "";
    }
  };

  if (hidden || phase === "idle") return null;
  // Home on a phone: the round button would sit on the hero's "envíos reales"
  // slider, so it only shows once the hero is scrolled past.
  if (phase === "docked" && overHero) return null;

  if (phase === "docked") {
    return (
      <button
        ref={dockRef}
        type="button"
        onClick={() => {
          setManual(true);
          setPhase("open");
        }}
        aria-label={`Ver promoción por Navidad: ${GIFT_NAME} de regalo`}
        className={cn(
          "gift-dock group fixed left-4 z-40 grid h-12 w-12 place-items-center rounded-full md:h-14 md:w-14 border border-white/15 bg-[#120a0c] shadow-[0_12px_30px_rgb(0_0_0/0.55)] transition-transform duration-200 ease-out-strong hover:scale-105 active:scale-95 md:left-8 md:bottom-8",
          onProduct ? "bottom-[calc(6.25rem+env(safe-area-inset-bottom,0px))]" : "bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]",
        )}
      >
        <span aria-hidden className="absolute inset-0 rounded-full [background:radial-gradient(circle_at_50%_40%,rgb(224_72_94/0.35),transparent_65%)]" />
        <span aria-hidden className="gift-dock__ring absolute inset-0 rounded-full border-2 border-[#ff8a9a]/60" />
        <span className="relative h-9 w-6">
          <Image src={GIFT_IMAGE} alt="" fill sizes="24px" className="object-contain drop-shadow-[0_3px_6px_rgb(0_0_0/0.6)]" />
        </span>
        <span aria-hidden className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-[#e0485e] text-white shadow-md">
          <Gift className="h-3 w-3" />
        </span>
        {/* Etiqueta al pasar el mouse (escritorio). */}
        <span className="pointer-events-none absolute left-[calc(100%+0.6rem)] hidden whitespace-nowrap rounded-full bg-[#120a0c] px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-lg ring-1 ring-white/10 transition-opacity duration-150 group-hover:opacity-100 md:block">
          {GIFT_NAME} de regalo
        </span>
      </button>
    );
  }

  const timerRunning = phase === "open" && !manual && !paused && !details;

  return (
    <div
      className={cn(
        "fixed inset-x-3 top-[5.6rem] z-[45] md:inset-x-auto md:right-8 md:top-[6.4rem] md:w-[25rem]",
        phase === "closing" ? "gift-note-out" : "gift-note-in",
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={cardRef}
        role="region"
        aria-labelledby="regalo-titulo"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative touch-pan-y select-none overflow-hidden rounded-[1.6rem] border border-white/12 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.85),0_0_0_1px_rgb(224_72_94/0.08)] transition-[transform,opacity] duration-200 ease-out-strong [background:radial-gradient(120%_90%_at_0%_0%,rgb(224_72_94/0.22),transparent_55%),radial-gradient(90%_80%_at_100%_100%,rgb(18_180_128/0.14),transparent_60%),#0d0b0c]"
      >
        {/* Nieve muy tenue, solo con efectos completos y sin "reducir movimiento". */}
        <span aria-hidden className="gift-snow pointer-events-none absolute inset-0" />

        <div className="relative flex gap-3 p-3.5 pr-11 sm:gap-4 sm:p-4 sm:pr-12">
          {/* La "caja de regalo": el Tag sobre una cinta roja cruzada. */}
          <div aria-hidden className="relative grid h-[4.25rem] w-[4.25rem] shrink-0 sm:h-[5.5rem] sm:w-[5.5rem] place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,rgb(255_255_255/0.14),rgb(255_255_255/0.03)_70%)] ring-1 ring-white/10">
            <span className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-gradient-to-b from-[#e0485e]/0 via-[#e0485e]/70 to-[#e0485e]/0" />
            <span className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-gradient-to-r from-[#e0485e]/0 via-[#e0485e]/70 to-[#e0485e]/0" />
            <span className="gift-float relative h-[3.4rem] w-[2.3rem] sm:h-[4.4rem] sm:w-[3rem]">
              <Image src={GIFT_IMAGE} alt="" fill sizes="48px" className="object-contain drop-shadow-[0_8px_12px_rgb(0_0_0/0.55)]" />
            </span>
            <span className="gift-spark absolute left-2.5 top-3 text-[0.6rem] text-[#ffd27a]">✦</span>
            <span className="gift-spark gift-spark--2 absolute bottom-3 right-2.5 text-[0.7rem] text-white">✦</span>
            <span className="gift-spark gift-spark--3 absolute right-3 top-2.5 text-[0.5rem] text-[#ff8a9a]">✦</span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-[#ff8a9a]">
              <Gift className="h-3.5 w-3.5" aria-hidden /> Promoción por Navidad
              <span className="ml-auto hidden font-medium normal-case tracking-normal text-white/40 sm:inline">REVOLT</span>
            </p>
            <p id="regalo-titulo" className="mt-1 text-base font-extrabold leading-snug text-white sm:mt-1.5 sm:text-[1.05rem]">
              Tu laptop viene con un {GIFT_NAME}
            </p>
            <p className="mt-1 text-[0.8125rem] leading-snug text-white/70 sm:text-sm">
              Un rastreador para encontrar tu laptop, mochila o llaves desde el celular.<span className="hidden sm:inline"> Gratis con cada compra.</span>
            </p>
            {until ? <p className="mt-1 text-xs font-semibold text-[#ff8a9a]">Válida hasta el {formatGiftDay(until)}</p> : null}

            <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:mt-3">
              {!onProduct ? (
                <a
                  href={onHome ? "#laptops" : "/#laptops"}
                  onClick={close}
                  className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-[#e0485e] px-3.5 text-[0.8125rem] font-bold sm:px-4 sm:text-sm text-white transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]"
                >
                  Ver laptops
                </a>
              ) : null}
              <button
                type="button"
                aria-expanded={details}
                aria-controls="regalo-detalles"
                onClick={() => setDetails((value) => !value)}
                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[0.8125rem] font-semibold sm:text-sm text-white/80 ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:text-white"
              >
                ¿Qué incluye?
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", details && "rotate-180")} aria-hidden />
              </button>
            </div>
          </div>
        </div>

        {/* Detalles: se despliegan con una transición de altura (grid 0fr → 1fr). */}
        <div
          id="regalo-detalles"
          aria-hidden={!details}
          className={cn("grid transition-[grid-template-rows] duration-300 ease-out-strong", details ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
        >
          <div className="overflow-hidden">
            <ul className="relative mx-4 mb-4 space-y-2.5 border-t border-white/10 pt-3.5 text-sm text-white/80">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8a9a]" aria-hidden />
                Pégalo o guárdalo en lo que no quieres perder y ubícalo desde tu celular.
              </li>
              <li className="flex gap-2.5">
                <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8a9a]" aria-hidden />
                Va incluido en tu pedido, sin costo extra.
              </li>
              <li className="flex gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8a9a]" aria-hidden />
                Para todas las laptops: en stock y en preventa.
              </li>
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            focusDock.current = true;
            close();
          }}
          aria-label="Ocultar aviso de la promoción"
          className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Tiempo antes de guardarse solo; se pausa con el mouse encima o con los detalles abiertos. */}
        {!manual ? (
          <span
            aria-hidden
            onAnimationEnd={close}
            style={{ animationDuration: `${AUTO_HIDE_MS}ms`, animationPlayState: timerRunning ? "running" : "paused" }}
            className="gift-timer absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-[#e0485e] to-[#ff8a9a]"
          />
        ) : null}
      </div>
    </div>
  );
}
