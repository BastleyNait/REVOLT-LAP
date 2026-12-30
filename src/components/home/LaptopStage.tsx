"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { usePointerTilt } from "@/components/fx/scroll-fx";
import { Icon } from "@/components/ui/Icon";

const AUTOPLAY_MS = 5200;
/** After the visitor touches the stage, autoplay stays quiet for this long. */
const IDLE_MS = 11000;

/** Signed shortest distance from the front card on a ring of `n`. */
function ringDistance(i: number, active: number, n: number) {
  const d = (((i - active) % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

/**
 * 3D stage: the featured laptops stand on a ring and the chosen one comes to
 * the front with its price and buttons. Cards and panels are server-rendered
 * (every laptop stays in the HTML); this only decides which one is in front.
 * Works with arrows, dots, swipe, keyboard and a click on any side card.
 */
export function LaptopStage({ cards, panels, names }: { cards: ReactNode[]; panels: ReactNode[]; names: string[] }) {
  const n = cards.length;
  const [{ active, prev }, setPos] = useState({ active: 0, prev: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const visible = useRef(true);
  const lastTouch = useRef(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  usePointerTilt(rootRef);

  const goTo = useCallback((next: number) => setPos((p) => ({ active: ((next % n) + n) % n, prev: p.active })), [n]);
  const step = useCallback((delta: number) => setPos((p) => ({ active: (p.active + delta + n) % n, prev: p.active })), [n]);
  const touched = () => (lastTouch.current = Date.now());

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    const io = root ? new IntersectionObserver(([entry]) => (visible.current = entry.isIntersecting), { threshold: 0.3 }) : null;
    if (root) io?.observe(root);
    const timer = setInterval(() => {
      if (hovered.current || !visible.current || document.hidden || Date.now() - lastTouch.current < IDLE_MS) return;
      step(1);
    }, AUTOPLAY_MS);
    return () => {
      clearInterval(timer);
      io?.disconnect();
    };
  }, [n, step]);

  const onPointerDown = (event: PointerEvent) => {
    touched();
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  };
  const onPointerMove = (event: PointerEvent) => {
    const d = drag.current;
    if (!d || d.moved) return;
    const dx = event.clientX - d.x;
    if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return;
    d.moved = true;
    step(dx < 0 ? 1 : -1);
  };
  const endDrag = () => setTimeout(() => (drag.current = null), 0);
  /** A click on a side card brings it to the front; only the front one opens its page. */
  const onCardClick = (event: MouseEvent, i: number) => {
    if (drag.current?.moved || i !== active) {
      event.preventDefault();
      if (!drag.current?.moved) {
        touched();
        goTo(i);
      }
    }
  };

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carrusel"
      aria-label="Laptops destacadas"
      className="ls"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hovered.current = true;
      }}
      onPointerLeave={() => (hovered.current = false)}
      onFocus={() => (hovered.current = true)}
      onBlur={() => (hovered.current = false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="ls-view" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
        {/* One-shot discharge every time a laptop arrives at the front. */}
        <span key={active} aria-hidden className="ls-flash" />
        <ul className="ls-ring">
          {cards.map((card, i) => {
            const d = ringDistance(i, active, n);
            const jump = Math.abs(d - ringDistance(i, prev, n)) > 1 && active !== prev;
            return (
              <li
                key={i}
                className="ls-card"
                data-a={Math.min(Math.abs(d), 3)}
                data-jump={jump || undefined}
                inert={Math.abs(d) > 2 || undefined}
                aria-hidden={d !== 0 || undefined}
                onClickCapture={(event) => onCardClick(event, i)}
                onDragStart={(event) => event.preventDefault()}
                style={{ "--d": d, "--a": Math.abs(d) } as CSSProperties}
              >
                {card}
              </li>
            );
          })}
        </ul>
        {n > 1 ? (
          <>
            <button type="button" className="ls-arrow ls-arrow--prev" aria-label="Laptop anterior" onClick={() => (touched(), step(-1))}>
              <Icon name="chevron-left" />
            </button>
            <button type="button" className="ls-arrow ls-arrow--next" aria-label="Laptop siguiente" onClick={() => (touched(), step(1))}>
              <Icon name="chevron-right" />
            </button>
          </>
        ) : null}
      </div>

      <div className="ls-panels">
        {panels.map((panel, i) => (
          <div key={i} className="ls-panel" data-on={i === active || undefined} inert={i !== active || undefined}>
            {panel}
          </div>
        ))}
      </div>

      {n > 1 ? (
        <div className="ls-dots">
          {names.map((name, i) => (
            <button key={i} type="button" aria-label={`Ver ${name}`} aria-current={i === active || undefined} onClick={() => (touched(), goTo(i))}>
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
