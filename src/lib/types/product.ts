import { siteConfig } from "@/lib/config/site";
/**
 * Domain types for the storefront/admin. These are camelCase and decoupled from
 * the snake_case Supabase rows (see ./database.ts). Mapping happens in the
 * products repository.
 */

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  /** Título del catálogo: modelo, procesador, RAM y almacenamiento. */
  name: string;
  /** Título para Google escrito a mano; null = automático (lib/seo/product-titles). */
  seoTitle: string | null;
  brand: string;
  price: number;
  originalPrice: number | null;
  currency: string;
  conditionGrade: string;
  processor: string | null;
  ram: string | null;
  storage: string | null;
  display: string | null;
  batteryHealth: string | null;
  description: string | null;
  verdict: string | null;
  /** Free-form extra specs rendered as the "bento" boxes on the detail page. */
  specs: ProductSpec[];
  images: string[];
  /** Marketing chips e.g. "MÁS VENDIDA", "EXCELENTE ESTADO". */
  badges: string[];
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Default condition label for new products (Spanish, shown on the storefront). */
export const DEFAULT_CONDITION = "Reacondicionada";

/**
 * "En camino": the laptop is already bought and on its way to Peru. Stored as a
 * reserved badge so it needs no database migration — `badges` already exists
 * and the admin API (and the deal-hunter publisher) already send it.
 */
export const IN_TRANSIT_BADGE = "EN CAMINO";
/** Sin plazo en la tienda: cambia según la laptop y casi siempre llega antes. */
export const IN_TRANSIT_LABEL = "Preventa · ya viene en camino";
export const IN_TRANSIT_NOTE = "Ya viene en camino. La fecha de llegada varía según la laptop: te la confirmamos por WhatsApp.";
/** Solo para el feed de Google Merchant, que exige una fecha estimada en "backorder". */
export const IN_TRANSIT_ETA_DAYS = 21;

/**
 * Promo de reserva: quien aparta una laptop en camino (todavía no está en
 * stock) puede activar un cupón en soles, que se coordina por WhatsApp.
 */
/** Default coupon; the live value is set in /admin/configuracion (getCouponPen). */
export const RESERVATION_COUPON_PEN = siteConfig.reservation.couponPen;

export function isInTransit(product: Pick<Product, "badges">): boolean {
  return product.badges.some((badge) => badge.trim().toUpperCase() === IN_TRANSIT_BADGE);
}

export type Availability = "in-stock" | "incoming" | "sold-out";

/** Catalogue state of a product. "En camino" wins over stock, same as StockStatus. */
export function availability(product: Pick<Product, "stock" | "badges">): Availability {
  if (isInTransit(product)) return "incoming";
  return product.stock > 0 ? "in-stock" : "sold-out";
}

const AVAILABILITY_RANK: Record<Availability, number> = { "in-stock": 0, incoming: 1, "sold-out": 2 };

/**
 * Storefront order: what can ship today comes first, then pre-sale, then sold
 * out. "Destacado" only reorders within each group, so a featured pre-sale
 * laptop never jumps above one that is in stock. Stable: keeps the incoming
 * order (newest first) for ties.
 */
export function sortForStorefront<T extends Pick<Product, "stock" | "badges" | "isFeatured">>(products: T[]): T[] {
  return products
    .map((product, index) => ({ product, index }))
    .sort(
      (a, b) =>
        AVAILABILITY_RANK[availability(a.product)] - AVAILABILITY_RANK[availability(b.product)] ||
        Number(b.product.isFeatured) - Number(a.product.isFeatured) ||
        a.index - b.index,
    )
    .map(({ product }) => product);
}

/** Badges without the reserved in-transit one (it is shown as availability, not as a chip). */
export function visibleBadges(product: Pick<Product, "badges">): string[] {
  return product.badges.filter((badge) => badge.trim().toUpperCase() !== IN_TRANSIT_BADGE);
}

/** The cover image, with a deterministic fallback so cards never render empty. */
export function productCover(product: Pick<Product, "images" | "name">): string {
  return product.images[0] ?? PLACEHOLDER_IMAGE;
}

export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'400'%20height%3D'300'%3E%3Crect%20width%3D'400'%20height%3D'300'%20fill%3D'%231b1b1b'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20fill%3D'%237fffd4'%20font-family%3D'monospace'%20font-size%3D'24'%20font-weight%3D'700'%20text-anchor%3D'middle'%20dominant-baseline%3D'middle'%3ENO%20IMAGE%3C%2Ftext%3E%3C%2Fsvg%3E";
