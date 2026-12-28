"use client";

import "./second-life.css";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { BadgeCheck, Camera, Fan, ScanLine, ShieldCheck, Sparkles } from "lucide-react";

/**
 * "Segunda vida": the cinematic version of /laptops-de-segunda.
 *
 * Every effect is a CSS transform/opacity driven by a couple of CSS variables
 * (--p = scroll progress, --mx/--my = pointer) that a small rAF loop writes
 * straight on the DOM (no React re-renders). Loops only run while the section
 * is on screen; with prefers-reduced-motion the CSS shows a static layout.
 */

export interface SecondLifeItem {
  slug: string;
  name: string;
  photo: string;
  photoAlt: string;
  spec: string | null;
  battery: string | null;
  price: string;
}

type Mode = "exit" | "pin" | "pass";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Writes --p (0…1) on the element while it is near the viewport.
 *  exit: 0 with its top at the top of the screen → 1 once scrolled past.
 *  pin:  progress through a tall section with a sticky child.
 *  pass: 0 when it enters at the bottom → 1 when it leaves at the top.
 */
function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: Mode, onFrame?: (p: number, el: HTMLElement) => void) {
  const frame = useRef(onFrame);
  frame.current = onFrame;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.sl = mode;
    if (reducedMotion()) {
      el.style.setProperty("--p", mode === "pass" ? "0.5" : "0");
      frame.current?.(mode === "pin" ? 1 : 0, el);
      return;
    }
    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw =
        mode === "exit"
          ? -rect.top / Math.max(1, rect.height)
          : mode === "pin"
            ? -rect.top / Math.max(1, rect.height - vh)
            : (vh - rect.top) / (vh + rect.height);
      const p = clamp(raw);
      el.style.setProperty("--p", p.toFixed(4));
      frame.current?.(p, el);
    };
    const request = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        el.toggleAttribute("data-on", visible);
        request();
      },
      { rootMargin: "25% 0px" },
    );
    io.observe(el);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(raf);
    };
  }, [ref, mode]);
}

/** Smoothed pointer position (--mx/--my in −1…1) for hover devices only. */
function usePointerTilt(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let tx = 0, ty = 0, x = 0, y = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      ty = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      kick();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

const DUST = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37.7) % 100}%`,
  top: `${(i * 53.3) % 100}%`,
  size: 2 + (i % 4),
  delay: `${(i % 9) * -1.3}s`,
  duration: `${9 + (i % 5) * 2.5}s`,
  depth: 0.4 + (i % 5) * 0.35,
}));

/* ───────────────────────────── Hero ───────────────────────────── */

export function SecondLifeHero({ items, children }: { items: SecondLifeItem[]; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "exit");
  usePointerTilt(ref);
  const [front, ...back] = items;

  return (
    <section ref={ref} className="sl-bleed sl-hero">
      <div aria-hidden className="sl-hero__bg">
        <div className="sl-orb sl-orb--a" />
        <div className="sl-orb sl-orb--b" />
        <div className="sl-floor">
          <div className="sl-floor__grid" />
        </div>
        <p className="sl-word sl-word--top">
          <span>SEGUNDA</span>
        </p>
        <p className="sl-word sl-word--bottom">
          <span>VIDA</span>
        </p>
        <div className="sl-dust">
          {DUST.map((d, i) => (
            <span
              key={i}
              style={
                {
                  left: d.left,
                  top: d.top,
                  width: d.size,
                  height: d.size,
                  animationDelay: d.delay,
                  animationDuration: d.duration,
                  "--depth": d.depth,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <div className="sl-hero__inner">
        <div className="sl-hero__copy">{children}</div>

        {front ? (
          <div className="sl-stage3d">
            <div className="sl-stack">
              {back.slice(0, 2).map((item, i) => (
                <Link
                  key={item.slug}
                  href={`/laptops/${item.slug}`}
                  tabIndex={-1}
                  aria-hidden
                  className={`sl-card sl-card--back sl-card--${i ? "right" : "left"}`}
                >
                  <span className="sl-card__in" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
                    <Image src={item.photo} alt="" fill sizes="(min-width: 1024px) 18rem, 40vw" className="object-cover" />
                    <span className="sl-card__shade" />
                  </span>
                </Link>
              ))}

              <Link href={`/laptops/${front.slug}`} className="sl-card sl-card--front" aria-label={`Ver ${front.name}`}>
                <span className="sl-card__in">
                  <Image src={front.photo} alt={front.photoAlt} fill priority sizes="(min-width: 1024px) 26rem, 78vw" className="object-cover" />
                  <span className="sl-card__shade" />
                  <span aria-hidden className="sl-scan" />
                  <span className="sl-card__foot">
                    <span className="sl-card__name">{front.name}</span>
                    <span className="sl-card__price">{front.price}</span>
                  </span>
                </span>
              </Link>

              <span aria-hidden className="sl-chip sl-chip--a">
                <ScanLine className="h-4 w-4" /> Diagnóstico <b>✓</b>
              </span>
              {front.spec ? (
                <span aria-hidden className="sl-chip sl-chip--b">
                  {front.spec}
                </span>
              ) : null}
              <span aria-hidden className="sl-chip sl-chip--c">
                <BadgeCheck className="h-4 w-4" /> {front.battery ? `Batería ${front.battery}` : "Todo funcional"}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <a href="#segunda-vida" className="sl-cue">
        <span className="sl-cue__mouse" aria-hidden />
        Desliza
      </a>
    </section>
  );
}

/* ──────────────────────── Pinned story ──────────────────────── */

export interface SecondLifeStep {
  title: string;
  body: string;
}

const CHECKS = ["Procesador", "Memoria", "Almacenamiento", "Batería", "Pantalla", "Teclado", "Puertos", "Cámara", "Audio", "Conectividad"];
const SPARKS = Array.from({ length: 9 }, (_, i) => ({
  left: `${8 + ((i * 41) % 80)}%`,
  top: `${10 + ((i * 29) % 72)}%`,
  delay: `${i * -0.37}s`,
}));
const BRANDS = ["Lenovo ThinkPad", "Dell Latitude", "HP EliteBook", "Lenovo Yoga", "HP ZBook"];

export function SecondLifeStory({
  steps,
  photos,
  photoAlt,
  warranty,
}: {
  steps: SecondLifeStep[];
  /** One per step (the last one repeats if there are fewer). */
  photos: string[];
  photoAlt: string;
  warranty: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const last = useRef(-1);

  useScrollProgress(ref, "pin", (p, el) => {
    const n = steps.length;
    const step = Math.min(n - 1, Math.floor(p * n));
    el.style.setProperty("--sp", clamp(p * n - step).toFixed(4));
    if (step === last.current) return;
    last.current = step;
    el.dataset.step = String(step);
    el.querySelectorAll<HTMLElement>("[data-i]").forEach((node) => {
      const i = Number(node.dataset.i);
      node.classList.toggle("is-on", i === step);
      node.classList.toggle("is-past", i < step);
    });
  });

  return (
    <section ref={ref} id="segunda-vida" aria-labelledby="segunda-vida-title" className="sl-bleed sl-story" style={{ "--n": steps.length } as CSSProperties}>
      <div className="sl-story__pin">
        <div className="sl-story__wrap">
          <div className="sl-story__text">
            <p className="sl-eyebrow">De la oficina a tus manos</p>
            <h2 id="segunda-vida-title" className="sl-story__h2">
              Así nace su <span className="sl-grad">segunda vida</span>
            </h2>
            <ol className="sl-steps">
              {steps.map((step, i) => (
                <li key={step.title} data-i={i} className={`sl-step${i === 0 ? " is-on" : ""}`}>
                  <span className="sl-step__num">
                    {String(i + 1).padStart(2, "0")}
                    <small>/{String(steps.length).padStart(2, "0")}</small>
                  </span>
                  <h3 className="sl-step__title">{step.title}</h3>
                  <p className="sl-step__body">{step.body}</p>
                </li>
              ))}
            </ol>
            <div aria-hidden className="sl-rail">
              <span className="sl-rail__fill" />
              {steps.map((step, i) => (
                <span key={step.title} data-i={i} className={`sl-rail__dot${i === 0 ? " is-on" : ""}`} />
              ))}
            </div>
          </div>

          <div aria-hidden className="sl-device">
            <div className="sl-device__glow" />
            <div className="sl-device__frame">
              {steps.map((step, i) => {
                const src = photos[Math.min(i, photos.length - 1)];
                return (
                  <div key={step.title} data-i={i} data-shot className={`sl-shot${i === 0 ? " is-on" : ""}`}>
                    <Image src={src} alt={i === 0 ? photoAlt : ""} fill sizes="(min-width: 1600px) 42vw, (min-width: 1024px) 45vw, 90vw" className="sl-device__img object-cover" />
                    <Image src={src} alt="" fill sizes="(min-width: 1600px) 42vw, (min-width: 1024px) 45vw, 90vw" className="sl-device__img sl-device__img--old object-cover" />
                  </div>
                );
              })}

              {/* 0 · Selección */}
              <div data-i={0} className="sl-fx sl-fx--select is-on">
                {BRANDS.map((brand, i) => (
                  <span key={brand} style={{ "--i": i } as CSSProperties}>
                    {brand}
                  </span>
                ))}
              </div>

              {/* 1 · Diagnóstico */}
              <div data-i={1} className="sl-fx sl-fx--scan">
                <span className="sl-beam" />
                <ul>
                  {CHECKS.map((check, i) => (
                    <li key={check} style={{ "--i": i } as CSSProperties}>
                      <b>✓</b> {check}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2 · Limpieza */}
              <div data-i={2} className="sl-fx sl-fx--clean">
                <span className="sl-sweep" />
                <Fan className="sl-fan" />
                {SPARKS.map((spark, i) => (
                  <Sparkles key={i} className="sl-spark" style={{ left: spark.left, top: spark.top, animationDelay: spark.delay }} />
                ))}
              </div>

              {/* 3 · Pruebas */}
              <div data-i={3} className="sl-fx sl-fx--test">
                <div className="sl-ring">
                  <span>
                    <ShieldCheck className="h-8 w-8" />
                    Todo funcional
                  </span>
                </div>
              </div>

              {/* 4 · Lista */}
              <div data-i={4} className="sl-fx sl-fx--ready">
                <div className="sl-stamp">
                  <BadgeCheck className="h-7 w-7" />
                  <strong>Lista para ti</strong>
                  <span>
                    <Camera className="h-3.5 w-3.5" /> Fotos reales · {warranty}
                  </span>
                </div>
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} className="sl-burst" style={{ "--i": i } as CSSProperties} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────── Words that light up ──────────────────── */

export function SecondLifeStatement({ lines }: { lines: { text: string; accent?: boolean }[] }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "pass");
  const words = lines.flatMap((line) => line.text.split(" ").map((word) => ({ word, accent: line.accent })));

  return (
    <section ref={ref} className="sl-say" style={{ "--n": words.length } as CSSProperties}>
      <p>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className={w.accent ? "sl-say__accent" : undefined} style={{ "--i": i } as CSSProperties}>
              {w.word}
            </span>{" "}
          </Fragment>
        ))}
      </p>
    </section>
  );
}

/* ─────────────────────── Photo rows ─────────────────────── */

export function SecondLifeRows({ rows }: { rows: SecondLifeItem[][] }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "pass");

  return (
    <section ref={ref} aria-label="Algunas laptops del catálogo" className="sl-bleed sl-rows">
      {rows.map((row, r) => (
        <div key={r} className="sl-row" style={{ "--dir": r % 2 ? 1 : -1 } as CSSProperties}>
          <div className={`sl-row__track${r % 2 ? " sl-row__track--rev" : ""}`}>
            {[0, 1].map((copy) =>
              row.map((item) => (
                <Link
                  key={`${copy}-${item.slug}`}
                  href={`/laptops/${item.slug}`}
                  className="sl-tile"
                  tabIndex={copy ? -1 : undefined}
                  aria-hidden={copy ? true : undefined}
                >
                  <Image src={item.photo} alt={copy ? "" : item.photoAlt} fill sizes="(min-width: 768px) 20rem, 60vw" className="object-cover" />
                  <span className="sl-tile__info">
                    <span>{item.name}</span>
                    <b>{item.price}</b>
                  </span>
                </Link>
              )),
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
