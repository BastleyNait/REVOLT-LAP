import "server-only";
import { unstable_cache } from "next/cache";
import { getAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { siteConfig } from "@/lib/config/site";

/**
 * Store settings editable from /admin/configuracion (table public.settings).
 * Every read falls back to the value in siteConfig, so the store keeps working
 * when Supabase or the table isn't there.
 */

export const SETTINGS_TAG = "settings";
const COUPON_KEY = "reservation_coupon_pen";

/** Allowed range for the reservation coupon, in soles. */
export const COUPON_MIN = 10;
export const COUPON_MAX = 1000;

export const DEFAULT_COUPON_PEN = siteConfig.reservation.couponPen;

async function readCoupon(): Promise<{ value: number; source: "db" | "default"; updatedAt: string | null; error?: string }> {
  if (!isSupabaseAdminConfigured) return { value: DEFAULT_COUPON_PEN, source: "default", updatedAt: null, error: "Supabase no está configurado" };
  try {
    const { data, error } = await getAdminClient().from("settings").select("value, updated_at").eq("key", COUPON_KEY).maybeSingle();
    if (error) return { value: DEFAULT_COUPON_PEN, source: "default", updatedAt: null, error: error.message };
    const n = Number(data?.value);
    if (!data || !Number.isFinite(n) || n < COUPON_MIN || n > COUPON_MAX) return { value: DEFAULT_COUPON_PEN, source: "default", updatedAt: null };
    return { value: Math.round(n), source: "db", updatedAt: data.updated_at };
  } catch (e) {
    return { value: DEFAULT_COUPON_PEN, source: "default", updatedAt: null, error: (e as Error).message };
  }
}

/** Reservation coupon in soles (cached; refreshed when the admin saves). */
export const getCouponPen = unstable_cache(async () => (await readCoupon()).value, ["reservation-coupon-pen"], {
  tags: [SETTINGS_TAG],
  // Refreshed by tag when the admin saves; this is only a safety net.
  revalidate: 86400,
});

/** Uncached, with where the value comes from (for the admin page). */
export const getCouponSetting = readCoupon;

export async function saveCouponPen(value: number): Promise<void> {
  const { error } = await getAdminClient()
    .from("settings")
    .upsert({ key: COUPON_KEY, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
}

/* ------------------------- Catalogue card style -------------------------- */

/**
 * "full": photo + spec list (for plain photos). "compact": the whole promo
 * image (which already shows the specs) and no spec list, so the card is
 * shorter. Chosen in /admin/configuracion.
 */
export type CardStyle = "full" | "compact";
const CARD_STYLE_KEY = "catalog_card_style";
export const DEFAULT_CARD_STYLE: CardStyle = "compact";

const isCardStyle = (v: unknown): v is CardStyle => v === "full" || v === "compact";

async function readCardStyle(): Promise<{ value: CardStyle; source: "db" | "default" }> {
  if (!isSupabaseAdminConfigured) return { value: DEFAULT_CARD_STYLE, source: "default" };
  try {
    const { data, error } = await getAdminClient().from("settings").select("value").eq("key", CARD_STYLE_KEY).maybeSingle();
    if (error || !data || !isCardStyle(data.value)) return { value: DEFAULT_CARD_STYLE, source: "default" };
    return { value: data.value, source: "db" };
  } catch {
    return { value: DEFAULT_CARD_STYLE, source: "default" };
  }
}

export const getCardStyle = unstable_cache(async () => (await readCardStyle()).value, ["catalog-card-style"], {
  tags: [SETTINGS_TAG],
  revalidate: 86400,
});

export const getCardStyleSetting = readCardStyle;

export async function saveCardStyle(value: CardStyle): Promise<void> {
  const { error } = await getAdminClient()
    .from("settings")
    .upsert({ key: CARD_STYLE_KEY, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
}

/* ------------------------- Regalo de temporada ------------------------- */
// Promo navideña: cada laptop incluye un rastreador Xiaomi Tag. Se activa o
// desactiva desde /admin/configuracion (sin SQL: es una fila más en settings).

import type { GiftPromo } from "@/lib/promo/gift";
export type { GiftPromo };

const GIFT_PROMO_KEY = "gift_promo_xiaomi_tag";

/** Encendida por defecto mientras no se guarde nada (campaña de Navidad 2026). */
export const DEFAULT_GIFT_PROMO: GiftPromo = { enabled: true, until: null };

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Acepta el formato viejo (solo true/false) y el nuevo ({ enabled, until }). */
function parseGiftPromo(value: unknown): GiftPromo | null {
  if (typeof value === "boolean") return { enabled: value, until: null };
  if (value && typeof value === "object" && typeof (value as GiftPromo).enabled === "boolean") {
    const until = (value as GiftPromo).until;
    return { enabled: (value as GiftPromo).enabled, until: typeof until === "string" && ISO_DAY.test(until) ? until : null };
  }
  return null;
}

async function readGiftPromo(): Promise<{ value: GiftPromo; source: "db" | "default" }> {
  if (!isSupabaseAdminConfigured) return { value: DEFAULT_GIFT_PROMO, source: "default" };
  try {
    const { data, error } = await getAdminClient().from("settings").select("value").eq("key", GIFT_PROMO_KEY).maybeSingle();
    const parsed = error || !data ? null : parseGiftPromo(data.value);
    if (!parsed) return { value: DEFAULT_GIFT_PROMO, source: "default" };
    return { value: parsed, source: "db" };
  } catch {
    return { value: DEFAULT_GIFT_PROMO, source: "default" };
  }
}

export const getGiftPromo = unstable_cache(async () => (await readGiftPromo()).value, ["gift-promo-xiaomi-tag-v2"], {
  tags: [SETTINGS_TAG],
  revalidate: 86400,
});

export const getGiftPromoSetting = readGiftPromo;

export async function saveGiftPromo(value: GiftPromo): Promise<void> {
  const { error } = await getAdminClient()
    .from("settings")
    .upsert({ key: GIFT_PROMO_KEY, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
}
