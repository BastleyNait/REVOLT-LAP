import type { Product } from "@/lib/types/product";
import { localizeLabel, withCapacityUnit } from "@/lib/utils/localize";

/**
 * Datos cortos para las tarjetas del catálogo. Todo sale de los campos del
 * equipo (procesador, RAM, almacenamiento, batería, descripción): nada se
 * inventa, y si un campo está vacío simplemente no aparece.
 */

/** "Intel Core i7-1165G7 (11.ª gen.)" → "i7-1165G7"; "AMD Ryzen 7 PRO 5850U" → "Ryzen 7 PRO 5850U". */
export function shortCpu(processor: string): string {
  const text = localizeLabel(processor);
  const intel = text.match(/\b(?:core\s+)?(i[3579])[\s-]?(\d{4,5}[a-z]{0,3}\d?)?\b/i);
  if (intel) return intel[2] ? `${intel[1].toLowerCase()}-${intel[2].toUpperCase()}` : intel[1].toLowerCase();
  const ultra = text.match(/\bcore\s+ultra\s+\d\s*\w*/i);
  if (ultra) return ultra[0].replace(/\s+/g, " ").trim();
  const ryzen = text.match(/\bryzen\s+\d(?:\s+pro)?(?:\s+\d{4}[a-z]{0,2})?/i);
  if (ryzen) return ryzen[0].replace(/\s+/g, " ").trim();
  const apple = text.match(/\b(?:apple\s+)?m[1-4](?:\s+(?:pro|max|ultra))?\b/i);
  if (apple) return apple[0].replace(/^apple\s+/i, "").toUpperCase().replace("PRO", "Pro").replace("MAX", "Max");
  // Desconocido: el texto tal cual, sin el paréntesis de la generación.
  return text.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

/** "16GB DDR4" → "16GB"; "512GB NVMe SSD" → "512GB SSD". */
function shortCapacity(value: string, keepSsd = false): string {
  const text = withCapacityUnit(value.trim());
  const size = text.match(/\d+(?:[.,]\d+)?\s?(?:GB|TB)/i)?.[0].replace(/\s/g, "").toUpperCase();
  if (!size) return text;
  return keepSsd && /\bssd\b/i.test(text) ? `${size} SSD` : size;
}

/** Línea de specs bajo el título: "i7-1165G7 · 16GB · 512GB SSD". */
export function cardSpecLine(product: Pick<Product, "processor" | "ram" | "storage">): string | null {
  const parts = [
    product.processor && shortCpu(product.processor),
    product.ram && shortCapacity(product.ram),
    product.storage && shortCapacity(product.storage, true),
  ].filter(Boolean) as string[];
  return parts.length ? parts.join(" · ") : null;
}

/**
 * Estado de batería tal como está cargado, acortado para la tarjeta
 * ("> 85% de capacidad" → ">85%"), o null si el equipo no lo tiene.
 */
export function batteryLabel(product: Pick<Product, "batteryHealth">): string | null {
  const value = product.batteryHealth?.trim();
  if (!value) return null;
  return localizeLabel(value)
    .replace(/\s*de capacidad\b/i, "")
    .replace(/([<>≥≤])\s+(\d)/, "$1$2")
    .trim();
}

const NEW_CHARGER_RE = /\bcargador\b[^.<\n]{0,30}\bnuev[oa]s?\b|\bnuev[oa]s?\b[^.<\n]{0,15}\bcargador\b/i;

/**
 * true solo cuando los datos del equipo dicen que viene con cargador nuevo
 * (en la descripción, las especificaciones extra o las etiquetas).
 */
export function includesNewCharger(product: Pick<Product, "description" | "specs" | "badges">): boolean {
  const description = (product.description ?? "").replace(/<[^>]+>/g, " ");
  const texts = [description, ...product.specs.map((spec) => `${spec.label} ${spec.value}`), ...product.badges];
  return texts.some((text) => NEW_CHARGER_RE.test(text));
}
