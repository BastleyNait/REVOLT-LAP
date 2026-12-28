"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Tiny scroll/pointer engine shared by the animated pages. It writes CSS
 * variables straight on the DOM in a rAF (no React re-renders) and only while
 * the section is near the viewport; the CSS turns them into transforms.
 * Sections get data-sl and, while on screen, data-on (to pause CSS loops).
 */

export type ScrollMode = "exit" | "pin" | "pass";

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Writes --p (0…1) on the element while it is near the viewport.
 *  exit: 0 with its top at the top of the screen → 1 once scrolled past.
 *  pin:  progress through a tall section with a sticky child.
 *  pass: 0 when it enters at the bottom → 1 when it leaves at the top.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: ScrollMode, onFrame?: (p: number, el: HTMLElement) => void) {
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
export function usePointerTilt(ref: RefObject<HTMLElement | null>) {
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
