"use client";

import { useState, type ReactNode } from "react";
import type { Availability } from "@/lib/types/product";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

type Filter = "all" | Availability;

/** Cards per "page" on phones. */
const PAGE = 4;

export interface CatalogItem {
  id: string;
  availability: Availability;
  /** Server-rendered <ProductCard />, passed through as-is. */
  card: ReactNode;
}

const ORDER: Filter[] = ["all", "in-stock", "incoming", "sold-out"];

/**
 * Availability filter for the catalogue (Todas / En stock / En camino /
 * Agotadas). The cards stay server-rendered; this only decides which ones are
 * shown. A filter with no products is disabled so it never leads to a blank grid.
 */
export function CatalogFilter({ items }: { items: CatalogItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  // Teléfonos: el catálogo se muestra de a PAGE tarjetas con "Ver más" para no
  // alargar la página; desde `sm` se ven todas. Las ocultas siguen en el HTML.
  const [shown, setShown] = useState(PAGE);
  const copy = siteConfig.home.inventory.filters;

  const counts: Record<Filter, number> = { all: items.length, "in-stock": 0, incoming: 0, "sold-out": 0 };
  for (const item of items) counts[item.availability] += 1;

  const visible = filter === "all" ? items : items.filter((item) => item.availability === filter);
  // En "Todas", las vendidas salen aparte al final (ver abajo).
  const main = filter === "all" ? visible.filter((item) => item.availability !== "sold-out") : visible;
  const sold = filter === "all" ? visible.filter((item) => item.availability === "sold-out") : [];
  const [soldOpen, setSoldOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label={copy.label}
        className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {ORDER.map((key) => {
          const active = filter === key;
          const disabled = key !== "all" && counts[key] === 0;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => {
                setFilter(key);
                setShown(PAGE);
              }}
              className={cn(
                "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.9375rem] font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-out-strong active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:pointer-events-none disabled:opacity-40",
                active
                  ? "border-primary bg-primary text-on-primary shadow-[0_0_18px_rgb(var(--c-primary)/0.3)]"
                  : "border-white/15 bg-white/5 text-on-background hover:border-primary/50 hover:text-primary",
              )}
            >
              {copy[key]}
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                  active ? "bg-black/20 text-on-primary" : "bg-white/10 text-on-surface-variant",
                )}
              >
                {counts[key]}
              </span>
            </button>
          );
        })}
      </div>

      {main.length ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 wide:grid-cols-4">
          {main.map((item, index) => (
            <li key={item.id} className={index < shown ? "h-full" : "hidden h-full sm:block"}>
              {item.card}
            </li>
          ))}
        </ul>
      ) : sold.length ? null : (
        <div className="glass rounded-3xl p-12 text-center">
          <p className="text-lg font-semibold text-on-surface-variant">{copy.emptyFilter}</p>
        </div>
      )}

      {main.length > shown ? (
        <button
          type="button"
          onClick={() => setShown((count) => count + PAGE)}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-6 font-bold text-primary transition-[transform,background-color] duration-150 ease-out-strong hover:bg-primary/15 active:scale-[0.98] sm:hidden"
        >
          Ver más laptops
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs tabular-nums">+{main.length - shown}</span>
        </button>
      ) : null}

      {/*
       * "Todas": las vendidas van al final, en su propio bloque, para que lo
       * primero que se vea sea lo que se puede comprar hoy o reservar. En
       * teléfonos el bloque arranca cerrado.
       */}
      {sold.length ? (
        <section aria-labelledby="laptops-vendidas" className="space-y-4 border-t border-white/10 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 id="laptops-vendidas" className="text-xl font-extrabold md:text-2xl">
                {copy.soldTitle} <span className="text-base font-semibold text-on-surface-variant">({sold.length})</span>
              </h3>
              <p className="mt-1 text-sm text-on-surface-variant">{copy.soldSubtitle}</p>
            </div>
            <button
              type="button"
              aria-expanded={soldOpen}
              aria-controls="laptops-vendidas-lista"
              onClick={() => setSoldOpen((open) => !open)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-[0.9375rem] font-semibold transition-colors duration-150 hover:border-primary/50 hover:text-primary sm:hidden"
            >
              {soldOpen ? "Ocultar" : "Ver vendidas"}
            </button>
          </div>
          <ul
            id="laptops-vendidas-lista"
            className={cn("grid-cols-1 gap-4 sm:grid sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 wide:grid-cols-4", soldOpen ? "grid" : "hidden")}
          >
            {sold.map((item) => (
              <li key={item.id} className="h-full">
                {item.card}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p role="status" aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? "laptop" : "laptops"}
      </p>
    </div>
  );
}
