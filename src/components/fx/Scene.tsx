"use client";

import "./reveal.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useScrollProgress, type ScrollMode } from "./scroll-fx";

/**
 * Server-friendly wrappers around the scroll engine, so a page can stay a
 * server component and only mark which blocks animate:
 *  <Scene>  writes --p (scroll progress) on a section.
 *  <Reveal> adds .is-in once the block enters the viewport (CSS does the rest;
 *           children can stagger with --k).
 */

export function Scene({
  mode = "pass",
  className,
  style,
  id,
  labelledBy,
  label,
  children,
}: {
  mode?: ScrollMode;
  className?: string;
  style?: CSSProperties;
  id?: string;
  labelledBy?: string;
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, mode);
  return (
    <section ref={ref} id={id} aria-labelledby={labelledBy} aria-label={label} className={className} style={style}>
      {children}
    </section>
  );
}

export function Reveal({
  className,
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: ReactNode;
  as?: "div" | "ul" | "ol" | "li";
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("is-in");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`rv ${className ?? ""}`}>
      {children}
    </Tag>
  );
}
