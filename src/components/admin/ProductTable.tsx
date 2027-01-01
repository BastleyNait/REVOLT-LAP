"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import type { Product } from "@/lib/types/product";
import { availability, isInTransit, productCover } from "@/lib/types/product";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatPrice } from "@/lib/utils/format";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { DeleteForm } from "./DeleteForm";
import { deleteProductAction, quickProductAction } from "@/app/admin/actions";

type Status = "all" | "in-stock" | "incoming" | "sold-out" | "hidden" | "featured" | "review";
type Sort = "recent" | "updated" | "price-asc" | "price-desc" | "name";

const STATUS_LABELS: Record<Status, string> = {
  all: "Todas",
  "in-stock": "En stock",
  incoming: "Preventa",
  "sold-out": "Vendidas",
  hidden: "Ocultas",
  featured: "Destacadas",
  review: "Por revisar",
};

const SORT_LABELS: Record<Sort, string> = {
  recent: "Más nuevas",
  updated: "Editadas hace poco",
  "price-asc": "Precio: menor a mayor",
  "price-desc": "Precio: mayor a menor",
  name: "Nombre (A-Z)",
};

const STORAGE_KEY = "revolt-admin-filters";

interface Filters {
  q: string;
  status: Status;
  brand: string;
  sort: Sort;
}

const DEFAULT_FILTERS: Filters = { q: "", status: "all", brand: "", sort: "recent" };

/** Lo que le falta a una ficha para verse bien en la tienda. */
export function reviewIssues(product: Product): string[] {
  const issues: string[] = [];
  if (product.images.length < 3) issues.push(product.images.length ? `Solo ${product.images.length} foto(s)` : "Sin fotos");
  if (!product.processor || !product.ram || !product.storage) issues.push("Faltan specs");
  if (!product.batteryHealth) issues.push("Sin batería");
  if (!product.description?.replace(/<[^>]*>/g, "").trim()) issues.push("Sin descripción");
  if (product.originalPrice !== null && product.originalPrice > 0 && product.originalPrice <= product.price) {
    issues.push("Precio antes ≤ precio");
  }
  return issues;
}

function matches(product: Product, status: Status): boolean {
  switch (status) {
    case "all":
      return true;
    case "hidden":
      return !product.isActive;
    case "featured":
      return product.isFeatured;
    case "review":
      return reviewIssues(product).length > 0;
    default:
      return availability(product) === status;
  }
}

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function searchText(product: Product): string {
  return normalize(
    [product.name, product.seoTitle, product.brand, product.slug, product.processor, product.ram, product.storage, product.display, product.conditionGrade]
      .filter(Boolean)
      .join(" "),
  );
}

function relativeDate(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  if (days < 30) return `hace ${days} días`;
  const months = Math.floor(days / 30);
  return months === 1 ? "hace 1 mes" : `hace ${months} meses`;
}

function loadFilters(): Filters {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_FILTERS, ...(JSON.parse(raw) as Partial<Filters>) } : DEFAULT_FILTERS;
  } catch {
    return DEFAULT_FILTERS;
  }
}

export function ProductTable({ products }: { products: Product[] }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [restored, setRestored] = useState(false);

  // Recuerda los filtros al volver de "Editar" (la página se recarga).
  useEffect(() => {
    setFilters(loadFilters());
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    } catch {
      /* sin almacenamiento: los filtros solo duran esta visita */
    }
  }, [filters, restored]);

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [key]: value }));

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")),
    [products],
  );

  const counts = useMemo(() => {
    const result = {} as Record<Status, number>;
    for (const status of Object.keys(STATUS_LABELS) as Status[]) {
      result[status] = products.filter((p) => matches(p, status)).length;
    }
    return result;
  }, [products]);

  const stats = useMemo(() => {
    const inStock = products.filter((p) => p.isActive && availability(p) === "in-stock");
    const value = inStock.filter((p) => p.currency === "PEN").reduce((sum, p) => sum + p.price * p.stock, 0);
    return {
      inStock: inStock.length,
      units: inStock.reduce((sum, p) => sum + p.stock, 0),
      incoming: products.filter((p) => p.isActive && isInTransit(p)).length,
      value,
    };
  }, [products]);

  const visible = useMemo(() => {
    const terms = normalize(filters.q).split(/\s+/).filter(Boolean);
    const list = products.filter(
      (p) =>
        matches(p, filters.status) &&
        (!filters.brand || p.brand.trim() === filters.brand) &&
        terms.every((term) => searchText(p).includes(term)),
    );
    const byDate = (key: "createdAt" | "updatedAt") => (a: Product, b: Product) => b[key].localeCompare(a[key]);
    const sorters: Record<Sort, (a: Product, b: Product) => number> = {
      recent: byDate("createdAt"),
      updated: byDate("updatedAt"),
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name, "es"),
    };
    return [...list].sort(sorters[filters.sort]);
  }, [products, filters]);

  if (products.length === 0) {
    return (
      <div className="glass rounded-3xl p-10 text-center shadow-neo">
        <p className="text-base font-semibold text-on-surface-variant">No hay productos todavía. Crea el primero.</p>
      </div>
    );
  }

  const filtered = filters.q || filters.status !== "all" || filters.brand;

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="En stock" value={String(stats.inStock)} hint={`${stats.units} unidades`} />
        <Stat label="Preventa" value={String(stats.incoming)} hint="en camino" />
        <Stat label="Por revisar" value={String(counts.review)} hint="fichas incompletas" warn={counts.review > 0} />
        <Stat label="Valor en stock" value={formatPrice(stats.value, "PEN")} hint="solo precios en soles" />
      </dl>

      <div className="glass space-y-3 rounded-2xl p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Buscar</span>
            <input
              type="search"
              value={filters.q}
              onChange={(event) => set("q", event.target.value)}
              placeholder="Buscar por nombre, marca, procesador, RAM…"
              className="w-full rounded-full border border-white/15 bg-black/30 px-5 py-2.5 text-sm text-on-background outline-none placeholder:text-on-surface-variant/70 focus:border-primary/60"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Marca</span>
            <select
              value={filters.brand}
              onChange={(event) => set("brand", event.target.value)}
              className="rounded-full border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-on-background outline-none focus:border-primary/60"
            >
              <option value="">Todas las marcas</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Ordenar</span>
            <select
              value={filters.sort}
              onChange={(event) => set("sort", event.target.value as Sort)}
              className="rounded-full border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-on-background outline-none focus:border-primary/60"
            >
              {(Object.keys(SORT_LABELS) as Sort[]).map((sort) => (
                <option key={sort} value={sort}>
                  {SORT_LABELS[sort]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Estado">
          {(Object.keys(STATUS_LABELS) as Status[]).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filters.status === status}
              onClick={() => set("status", status)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                filters.status === status
                  ? "border-primary bg-primary text-on-primary"
                  : "border-white/15 bg-white/5 text-on-background hover:border-white/30",
                status === "review" && filters.status !== status && counts.review > 0 && "border-deal/50 text-deal",
              )}
            >
              {STATUS_LABELS[status]}
              <span className="text-xs opacity-70">{counts[status]}</span>
            </button>
          ))}
          {filtered ? (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...DEFAULT_FILTERS, sort: prev.sort }))}
              className="ml-auto text-sm font-semibold text-on-surface-variant underline underline-offset-4 hover:text-on-background"
            >
              Limpiar filtros
            </button>
          ) : null}
        </div>
      </div>

      <p className="text-sm text-on-surface-variant" aria-live="polite">
        {visible.length === products.length ? `${products.length} productos` : `${visible.length} de ${products.length} productos`}
      </p>

      {visible.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm font-semibold text-on-surface-variant">
          Nada coincide con estos filtros.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((product) => (
            <Row key={product.id} product={product} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value, hint, warn }: { label: string; value: string; hint: string; warn?: boolean }) {
  return (
    <div className={cn("glass rounded-2xl p-3 md:p-4", warn && "ring-1 ring-deal/50")}>
      <dt className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{label}</dt>
      <dd className={cn("mt-1 font-display-lg text-xl font-black tracking-tight md:text-2xl", warn && "text-deal")}>{value}</dd>
      <dd className="text-xs text-on-surface-variant">{hint}</dd>
    </div>
  );
}

const STATE_CHIP = {
  "in-stock": { label: "En stock", className: "bg-primary/15 text-primary" },
  incoming: { label: "Preventa", className: "bg-deal/15 text-deal" },
  "sold-out": { label: "Vendida", className: "bg-white/10 text-on-surface-variant" },
} as const;

function Row({ product }: { product: Product }) {
  const state = availability(product);
  const chip = STATE_CHIP[state];
  const issues = reviewIssues(product);
  const specs = [product.processor, product.ram, product.storage].filter(Boolean).join(" · ");

  return (
    <li
      className={cn(
        "glass flex flex-col gap-3 rounded-2xl p-3 md:flex-row md:items-center md:gap-4",
        !product.isActive && "opacity-60",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-container">
          <SafeImage src={productCover(product)} alt="" fill sizes="80px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("rounded-full px-2 py-0.5 text-[0.6875rem] font-bold uppercase", chip.className)}>{chip.label}</span>
            {!product.isActive ? (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.6875rem] font-bold uppercase">Oculta</span>
            ) : null}
            {product.isFeatured ? (
              <span className="rounded-full bg-deal/15 px-2 py-0.5 text-[0.6875rem] font-bold uppercase text-deal">★ Destacada</span>
            ) : null}
          </div>
          <Link href={`/admin/${product.id}/edit`} className="mt-1 block truncate font-extrabold tracking-tight hover:text-primary">
            {product.name}
          </Link>
          <p className="truncate text-xs text-on-surface-variant">
            {[product.brand, specs, product.batteryHealth && `Batería ${product.batteryHealth}`, `${product.images.length} fotos`, `editada ${relativeDate(product.updatedAt)}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {issues.length ? (
            <p className="mt-1 flex flex-wrap gap-1">
              {issues.map((issue) => (
                <span key={issue} className="rounded-full border border-deal/40 px-2 py-0.5 text-[0.6875rem] font-semibold text-deal">
                  {issue}
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 md:justify-end">
        <div className="text-right">
          <PriceEditor product={product} />
          <StockEditor product={product} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 md:shrink-0 md:flex-nowrap md:justify-end">
        <QuickToggle product={product} op="active" current={product.isActive} on="Visible" off="Oculta" />
        <QuickToggle product={product} op="featured" current={product.isFeatured} on="★" off="☆" title="Destacada en el inicio" />
        {state !== "sold-out" ? (
          <QuickForm id={product.id} op="sold-out" confirm={`¿Marcar "${product.name}" como vendida?`}>
            <PendingButton className={buttonClasses({ variant: "outline", size: "sm" })}>Vendida</PendingButton>
          </QuickForm>
        ) : null}
        <Link href={`/admin/${product.id}/edit`} className={buttonClasses({ variant: "primary", size: "sm" })}>
          Editar
        </Link>
        <details className="relative">
          <summary className={cn(buttonClasses({ variant: "outline", size: "sm" }), "list-none px-3 [&::-webkit-details-marker]:hidden")} aria-label="Más acciones">
            ⋯
          </summary>
          <div className="absolute right-0 z-20 mt-2 flex w-40 flex-col gap-1.5 rounded-2xl border border-white/15 bg-[#0b100e] p-2 shadow-neo">
            <Link href={`/laptops/${product.slug}`} target="_blank" className={buttonClasses({ variant: "outline", size: "sm" })}>
              Ver en tienda
            </Link>
            <Link href={`/admin/new?from=${product.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
              Duplicar
            </Link>
            <DeleteForm id={product.id} name={product.name} action={deleteProductAction} />
          </div>
        </details>
      </div>
    </li>
  );
}

function QuickForm({ id, op, children, confirm, extra }: { id: string; op: string; children: React.ReactNode; confirm?: string; extra?: Record<string, string> }) {
  return (
    <form
      action={quickProductAction}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
      {Object.entries(extra ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
    </form>
  );
}

function PendingButton({ children, className, title, pressed }: { children: React.ReactNode; className?: string; title?: string; pressed?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} title={title} aria-label={title} aria-pressed={pressed} className={cn(className, pending && "opacity-50")}>
      {pending ? "…" : children}
    </button>
  );
}

function QuickToggle({ product, op, current, on, off, title }: { product: Product; op: string; current: boolean; on: string; off: string; title?: string }) {
  return (
    <QuickForm id={product.id} op={op} extra={{ current: String(current) }}>
      <PendingButton
        title={title}
        pressed={current}
        className={cn(
          buttonClasses({ variant: "outline", size: "sm" }),
          current && "border-primary/60 bg-primary/15 text-primary",
          op === "featured" && "px-3",
        )}
      >
        {current ? on : off}
      </PendingButton>
    </QuickForm>
  );
}

/** Stock editable en la misma fila: − / número / +. */
function StockEditor({ product }: { product: Product }) {
  const step = (delta: number) => String(Math.max(0, product.stock + delta));
  return (
    <div className="mt-1 flex items-center justify-end gap-1 text-xs text-on-surface-variant">
      <span>Stock</span>
      <QuickForm id={product.id} op="stock" extra={{ stock: step(-1) }}>
        <PendingButton title={`Bajar stock de ${product.name}`} className="grid h-6 w-6 place-items-center rounded-full border border-white/15 hover:border-white/40 disabled:opacity-40">
          −
        </PendingButton>
      </QuickForm>
      <span className="min-w-[1.5ch] text-center font-bold text-on-background">{product.stock}</span>
      <QuickForm id={product.id} op="stock" extra={{ stock: step(1) }}>
        <PendingButton title={`Subir stock de ${product.name}`} className="grid h-6 w-6 place-items-center rounded-full border border-white/15 hover:border-white/40">
          +
        </PendingButton>
      </QuickForm>
    </div>
  );
}

/** Precio editable en la misma fila: clic → campo; Enter guarda, Esc cancela. */
function PriceEditor({ product }: { product: Product }) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        title="Cambiar precio"
        aria-label={`Cambiar precio de ${product.name}`}
        className="group inline-flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 font-display-lg text-xl font-black tracking-tight transition-colors hover:bg-white/10"
      >
        {formatPrice(product.price, product.currency)}
        <span aria-hidden className="text-sm font-normal text-on-surface-variant opacity-60 group-hover:opacity-100">✎</span>
      </button>
    );
  }

  return (
    <QuickForm id={product.id} op="price">
      <PriceField product={product} inputRef={inputRef} onDone={() => setEditing(false)} />
    </QuickForm>
  );
}

function PriceField({ product, inputRef, onDone }: { product: Product; inputRef: React.RefObject<HTMLInputElement | null>; onDone: () => void }) {
  const { pending } = useFormStatus();
  const wasPending = useRef(false);

  // Cierra el campo cuando termina de guardar.
  useEffect(() => {
    if (wasPending.current && !pending) onDone();
    wasPending.current = pending;
  }, [pending, onDone]);

  return (
    <span className="flex items-center justify-end gap-1">
      <span className="text-sm font-bold text-on-surface-variant">{product.currency === "USD" ? "$" : "S/"}</span>
      <input
        ref={inputRef}
        name="price"
        type="text"
        inputMode="decimal"
        defaultValue={String(product.price)}
        disabled={pending}
        aria-label={`Nuevo precio de ${product.name}`}
        onKeyDown={(event) => {
          if (event.key === "Escape") onDone();
        }}
        className="w-24 rounded-lg border border-primary/60 bg-black/40 px-2 py-1 text-right font-display-lg text-lg font-black text-on-background outline-none focus:ring-2 focus:ring-primary/50"
      />
      <button type="submit" disabled={pending} title="Guardar precio" aria-label="Guardar precio" className="grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-bold text-on-primary disabled:opacity-50">
        {pending ? "…" : "✓"}
      </button>
      <button type="button" onClick={onDone} disabled={pending} title="Cancelar" aria-label="Cancelar" className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-sm hover:border-white/40">
        ✕
      </button>
    </span>
  );
}
