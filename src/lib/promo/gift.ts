/**
 * Promoción por Navidad (Xiaomi Tag de regalo). Pure helpers, safe to import
 * from client components; the setting itself lives in repositories/settings.
 */

export const GIFT_NAME = "Xiaomi Tag";

/** Encendida o no, y hasta qué día (inclusive, hora de Lima). */
export interface GiftPromo {
  enabled: boolean;
  /** "YYYY-MM-DD" o null = sin fecha de fin. */
  until: string | null;
}

/** Hoy en Lima como "YYYY-MM-DD". */
export function todayInLima(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(now);
}

/** Encendida y sin pasar la fecha de fin. */
export function isGiftPromoActive(promo: GiftPromo, now = new Date()): boolean {
  return promo.enabled && (!promo.until || todayInLima(now) <= promo.until);
}

/** "2026-12-31" → "31 de diciembre". */
export function formatGiftDay(day: string): string {
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
}
