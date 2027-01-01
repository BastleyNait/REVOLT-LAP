import type { Product } from "@/lib/types/product";
import { dedicatedGpu } from "@/lib/utils/gpu";

/**
 * Cada laptop tiene dos títulos:
 *
 * - `name`: el del catálogo, técnico ("HP ZBook Fury 15 G7 i7 10ma 32GB 1TB SSD").
 * - título para Google: cómo la busca la gente ("Laptop HP para AutoCAD, diseño
 *   y programación — 32GB RAM…"). Va en <title>, al compartir el enlace, bajo
 *   el nombre en la ficha y en el feed de Google.
 *
 * El segundo se escribe en el admin; si está vacío se arma solo con los datos
 * de la laptop (ver autoSeoTitle). Sin dependencias de servidor: el formulario
 * del admin lo usa para mostrar el título automático.
 */

/** Fila reservada dentro de `specs` donde se guarda (así no hace falta SQL). */
export const SEO_TITLE_SPEC = "Título para Google";

type Source = Pick<
  Product,
  "name" | "brand" | "processor" | "ram" | "storage" | "display" | "description" | "specs" | "badges" | "conditionGrade"
>;

/* --------------------------------- Modelo -------------------------------- */

const MODEL_RES = [
  /\bthink(?:pad|book)\s+(?:[a-z]{1,2}\d{1,3}[a-z]?|\d{2}[a-z]?)(?:\s+(?:yoga|carbon|nano|extreme|tablet))?(?:\s+(?:gen\.?\s*\d{1,2}i?|\d{1,2}(?:st|nd|rd|th)\s+gen|g\d{1,2}))?(?:\s+(?:itl|iil|are|acl|aba|iap|irl|abp))?\b/i,
  /\b(?:elitebook|probook|zbook)(?:\s+(?:x360|fury|firefly|power|studio|create|ultra))*\s+\d{2,4}[a-z]?(?:\s+g\d{1,2})?\b/i,
  /\b(?:latitude|precision|xps|inspiron|vostro)\s+\d{2,4}\b/i,
  /\bdynabook\s+(?:port[eé]g[eé]|tecra|satellite)\s+[a-z]\d+\w*(?:-\w+)?/i,
];

const FAMILIES = [
  "ThinkPad", "ThinkBook", "EliteBook", "ProBook", "ZBook", "Latitude", "Precision", "XPS", "Inspiron", "Vostro",
  "Dynabook", "Tecra", "Satellite", "Yoga", "Carbon", "Nano", "Extreme", "Fury", "Firefly", "Power", "Studio", "Create", "Gen",
];

function tidyModel(model: string): string {
  let out = model.replace(/\s+/g, " ").trim().replace(/\b(\d{1,2})(?:st|nd|rd|th)\s+gen\b/i, "Gen $1");
  for (const word of FAMILIES) out = out.replace(new RegExp(`\\b${word}\\b`, "gi"), word);
  return out
    .replace(/\b(?:g\d{1,2}|itl|iil|are|acl|aba|iap|irl|abp)\b/gi, (m) => m.toUpperCase())
    .replace(/\b([a-z])(\d{1,3}[a-z]?)\b/g, (_, letter: string, rest: string) => letter.toUpperCase() + rest);
}

const plain = (html: string | null) => (html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

/** Modelo con su escritura oficial ("thinkpad e14 GEN 2" → "ThinkPad E14 Gen 2"). */
export function findModel(text: string): string | null {
  for (const re of MODEL_RES) {
    const match = text.match(re);
    if (match) return tidyModel(match[0]);
  }
  return null;
}

function makerOf(model: string, brand: string): string {
  if (/^Think/.test(model)) return "Lenovo";
  if (/^(?:Elite|Pro|Z)Book/.test(model)) return "HP";
  if (/^(?:Latitude|Precision|XPS|Inspiron|Vostro)/.test(model)) return "Dell";
  return /^Dynabook/.test(model) ? "" : brand;
}

/* ------------------------------ Datos cortos ----------------------------- */

const ordinal = (n: number) => `${n}${({ 6: "ta", 7: "ma", 8: "va", 9: "na", 10: "ma" } as Record<number, string>)[n] ?? "va"}`;

/** "Intel Core i7 (10.ª generación)" o "i9 10885H" → "i7 10ma", "i9 10ma". */
function shortCpu(processor: string | null): string | null {
  const text = processor ?? "";
  const ryzen = text.match(/\bryzen\s+([3579])\b/i);
  if (ryzen) return `Ryzen ${ryzen[1]}`;
  const ultra = text.match(/\bultra\s+([579])\b/i);
  if (ultra) return `Core Ultra ${ultra[1]}`;
  const core = text.match(/\bi([3579])\b/i);
  if (!core) return null;
  const written = text.match(/\b(\d{1,2})\s*(?:\.\s*ª|[ªº]|[vmn]a|ta|th)?\s*gen/i)?.[1];
  const number = text.match(/\bi[3579][\s-]+(\d{4,5})/i)?.[1];
  const fromNumber = number && (number.length === 5 || number.startsWith("1") ? number.slice(0, 2) : number.slice(0, 1));
  const gen = Number(written ?? fromNumber);
  return gen >= 6 && gen <= 14 ? `i${core[1]} ${ordinal(gen)}` : `i${core[1]}`;
}

function capacity(value: string | null): string | null {
  const match = (value ?? "").match(/(\d+)\s*(TB|GB)?/i);
  if (!match) return null;
  return `${match[1]}${(match[2] ?? (Number(match[1]) <= 4 ? "TB" : "GB")).toUpperCase()}`;
}

function shortStorage(value: string | null): string | null {
  const size = capacity(value);
  return size && `${size} ${/\bhdd\b/i.test(value ?? "") ? "HDD" : "SSD"}`;
}

/* ---------------------------- Título del catálogo ------------------------ */

/** El modelo con sus mayúsculas; el resto del nombre queda como se escribió. */
const tidyName = (name: string) => MODEL_RES.reduce((text, re) => text.replace(re, tidyModel), name);

/** El nombre dice para qué sirve, pero no qué modelo es ("Laptop HP — para AutoCAD…"). */
const isEverydayName = (name: string) => !findModel(name);

function technicalName(product: Source): string | null {
  const model = findModel(plain(product.description));
  const cpu = shortCpu(product.processor);
  if (!model || !cpu) return null;
  const gpu = dedicatedGpu(product)?.replace(/\bquadro\s+/i, "");
  return [makerOf(model, product.brand), model, cpu, capacity(product.ram), shortStorage(product.storage), gpu].filter(Boolean).join(" ");
}

/**
 * Los dos títulos a partir de lo guardado. Las laptops publicadas solo con un
 * nombre de uso diario lo conservan como título para Google, y su título de
 * catálogo sale del modelo que dice la descripción.
 */
export function resolveTitles(product: Source, stored: string | null): { name: string; seoTitle: string | null } {
  const name = tidyName(product.name);
  if (stored || !isEverydayName(name)) return { name, seoTitle: stored };
  return { name: technicalName(product) ?? name, seoTitle: tidyTitle(product.name) };
}

const tidyTitle = (title: string) =>
  title
    .replace(/\s+/g, " ")
    .replace(/\s+-{1,2}\s+/g, " — ")
    .replace(/\b(\d+) RAM\b/i, "$1GB RAM")
    .trim();

/* ---------------------------- Título para Google ------------------------- */

const HIGH_END_RE = /\bThinkPad (?:[TXPZ]\d|X1)|\b(?:EliteBook|ZBook|XPS|Precision)\b|\bLatitude [79]\d|\bPort[eé]g[eé]\b/i;
const CONVERTIBLE_RE = /\bThinkPad \w+ Yoga\b|\bx360\b|\b2\s*(?:en|in)\s*1\b|\bconvertible\b/i;
const WORKSTATION_GPU_RE = /\b(?:quadro|rtx|gtx|t\d{3,4}|p\d{3,4}|a\d{3,4}|m\d{4})\b/i;

/** Para qué sirve esta laptop, solo con lo que dicen sus datos. */
export function autoSeoTitle(product: Source): string {
  const text = `${product.name} ${product.display ?? ""} ${product.specs.map((s) => `${s.label} ${s.value}`).join(" ")} ${plain(product.description)}`;
  const gpu = dedicatedGpu(product);
  const ram = capacity(product.ram);
  const touch = /(?<!\bno )\bt[áa]ctil(?![a-zá-ú])/i.test(text);
  const fast = /\b(?:i[79]|ryzen\s+[79]|ultra\s+[79])\b/i.test(product.processor ?? "") && parseInt(ram ?? "0", 10) >= 16;
  const withTouch = touch ? " con pantalla táctil" : "";
  const big = parseFloat((product.display ?? "").replace(",", ".")) >= 15;

  const use = gpu
    ? WORKSTATION_GPU_RE.test(gpu)
      ? "para AutoCAD, diseño y programación"
      : "con gráfica dedicada, para diseño y programación"
    : CONVERTIBLE_RE.test(text)
      ? "convertible en tablet, pantalla táctil, para estudio y trabajo"
      : HIGH_END_RE.test(findModel(text) ?? "")
        ? `de gama alta${withTouch}, para trabajo profesional`
        : fast
          ? `de alto rendimiento${withTouch || (big ? " con pantalla grande" : "")}, para trabajo y programación`
          : `${withTouch ? `${withTouch.trim()}, ` : ""}para trabajo, estudio y uso diario`;

  const vram = gpu?.match(/(\d{1,2})\s?GB/i)?.[1];
  const data = [ram && `${ram} RAM`, shortStorage(product.storage), vram && `${vram}GB dedicada`].filter(Boolean).join(", ");
  return `Laptop ${product.brand} ${use}${data ? ` — ${data}` : ""}`;
}

/** El título que ve Google: el escrito en el admin o el automático. */
export const seoTitleOf = (product: Source & Pick<Product, "seoTitle">) => product.seoTitle || autoSeoTitle(product);

/**
 * La parte "para qué sirve" del título para Google, sin la RAM ni el disco, que
 * la ficha ya muestra: "Laptop HP para AutoCAD, diseño y programación".
 */
export function seoTagline(product: Source & Pick<Product, "seoTitle">): string | null {
  const title = seoTitleOf(product);
  if (title === product.name) return null;
  const cut = title.search(/\b\d+\s?(?:GB|TB)\b/i);
  const text = (cut > 0 ? title.slice(0, cut) : title)
    .replace(/[\s—–,·-]+$/, "")
    .replace(/^(Laptop \S+) — /, "$1 ");
  return text.length > 8 ? text : null;
}
