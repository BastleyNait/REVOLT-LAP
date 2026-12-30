"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

const AUTOPLAY_MS = 5500;
/** After the visitor touches the stage, autoplay stays quiet for this long. */
const IDLE_MS = 11000;

/**
 * The chip socket: one featured laptop at a time, "powered on" with a surge
 * that runs through the board every time it changes. Images, panels and board
 * are server-rendered (every laptop stays in the HTML); this only decides
 * which one is plugged in. Arrows, swipe, keyboard and a gentle autoplay.
 */
export function ChipStage({ board, surge, chips, panels }: { board: ReactNode; surge: ReactNode; chips: ReactNode[]; panels: ReactNode[] }) {
  const n = chips.length;
  // `prev` is null until the first change, so nothing animates (or delays) the first paint.
  const [{ active, prev }, setPos] = useState<{ active: number; prev: number | null }>({ active: 0, prev: null });
  const rootRef = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const visible = useRef(true);
  const lastTouch = useRef(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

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
    if (!d || d.moved || n < 2) return;
    const dx = event.clientX - d.x;
    if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return;
    d.moved = true;
    step(dx < 0 ? 1 : -1);
  };
  const endDrag = () => setTimeout(() => (drag.current = null), 0);
  const near = (i: number) => i === active || i === prev || i === (active + 1) % n || i === (active - 1 + n) % n;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carrusel"
      aria-label="Laptops destacadas"
      className="hb-stage"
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
      <div className="hb-socket">
        {board}
        <span key={active} aria-hidden className="hb-surge" data-soft={prev === null || undefined}>
          {surge}
        </span>
        <ul
          className="hb-chip"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (drag.current?.moved) event.preventDefault();
          }}
        >
          {chips.map((chip, i) => (
            <li
              key={i}
              data-on={i === active || undefined}
              data-prev={(i === prev && i !== active) || undefined}
              data-moved={prev !== null || undefined}
              // The rest are not laid out, so their photos are not downloaded until they are next.
              hidden={!near(i)}
              inert={i !== active || undefined}
            >
              {chip}
            </li>
          ))}
        </ul>
      </div>

      <div className="hb-panels">
        {n > 1 ? (
          <div className="hb-nav">
            <button type="button" aria-label="Laptop anterior" onClick={() => (touched(), step(-1))}>
              <Icon name="chevron-left" />
            </button>
            <p aria-live="off">
              {active + 1}/{n}
            </p>
            <button type="button" aria-label="Laptop siguiente" onClick={() => (touched(), step(1))}>
              <Icon name="chevron-right" />
            </button>
          </div>
        ) : null}
        {panels.map((panel, i) => (
          <div key={i} className="hb-panel" data-on={i === active || undefined} inert={i !== active || undefined}>
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
