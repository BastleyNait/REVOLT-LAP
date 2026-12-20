import type { Product } from "@/lib/types/product";
import { localizeLabel, withCapacityUnit } from "@/lib/utils/localize";

/**
 * Datos cortos para las tarjetas del catálogo en teléfonos. Todo sale de los
 * campos del equipo: si un campo está vacío, simplemente no aparece.
 */

/** "Intel Core i7 (10.ª generación)" → "Core i7 10.ª"; "AMD Ryzen 7 (serie 4000)" → "Ryzen 7"; "i9 10885H" → "Core i9". */
export function shortCpu(processor: string): string {
  const text = localizeLabel(processor);
  const gen = text.match(/(\d{1,2})\.ª/)?.[1];
  const intel = text.match(/\bi([3579])\b|\bi([3579])[\s-]?\d{4,5}/i);
  if (intel) return `Core i${intel[1] ?? intel[2]}${gen ? ` ${gen}.ª` : ""}`;
  const ultra = text.match(/\bcore\s+ultra\s+\d/i);
  if (ultra) return ultra[0].replace(/\s+/g, " ");
  const ryzen = text.match(/\bryzen\s+\d/i);
  if (ryzen) return ryzen[0].replace(/\s+/g, " ").replace(/^r/, "R");
  const apple = text.match(/\bm[1-4](?:\s+(?:pro|max))?\b/i);
  if (apple) return `Apple ${apple[0].toUpperCase()}`;
  return text.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

/** "16GB DDR4" → "16GB"; "512 SSD" → "512GB". */
function shortCapacity(value: string): string {
  const text = withCapacityUnit(value.trim());
  return text.match(/\d+(?:[.,]\d+)?\s?(?:GB|TB)/i)?.[0].replace(/\s/g, "").toUpperCase() ?? text;
}

/** "Core i7 10.ª · 16GB · 512GB". */
export function cardSpecLine(product: Pick<Product, "processor" | "ram" | "storage">): string | null {
  const parts = [
    product.processor && shortCpu(product.processor),
    product.ram && shortCapacity(product.ram),
    product.storage && shortCapacity(product.storage),
  ].filter(Boolean) as string[];
  return parts.length ? parts.join(" · ") : null;
}

/** "91%" / "99" → "91%" / "99%"; null si el equipo no lo tiene cargado. */
export function batteryLabel(product: Pick<Product, "batteryHealth">): string | null {
  const value = product.batteryHealth?.trim();
  if (!value) return null;
  const pct = value.match(/\d{1,3}/)?.[0];
  return pct ? `${pct}%` : localizeLabel(value);
}

/**
 * Foto real del equipo para las tarjetas en teléfonos: la primera imagen que
 * no es un flyer (los flyers se suben con "flyer" en el nombre). A ese tamaño
 * el flyer no se lee y todos se ven iguales; la foto sí distingue cada equipo.
 */
export function cardPhoto(product: Pick<Product, "images">): string | null {
  return product.images.find((url) => !/flyer/i.test(url)) ?? null;
}
