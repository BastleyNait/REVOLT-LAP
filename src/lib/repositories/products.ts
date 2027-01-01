import { IN_TRANSIT_BADGE, sortForStorefront } from "@/lib/types/product";
import { cache } from "react";
import type { Product } from "@/lib/types/product";
import type { ProductInsert, ProductRow } from "@/lib/types/database";
import type { ProductInput } from "@/lib/validators/product";
import { getPublicClient } from "@/lib/supabase/client";
import { getAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { cleanStoredRichText, sanitizeRichText } from "@/lib/rich-text/sanitize";
import { SEO_TITLE_SPEC, resolveTitles } from "@/lib/seo/product-titles";
import {
  fallbackProducts,
  findFallbackById,
  findFallbackBySlug,
} from "@/lib/data/fallback-products";

/**
 * Single data-access layer for products. Every page, server action and API
 * route goes through here — nothing talks to Supabase directly. When Supabase
 * isn't configured, reads transparently fall back to the demo catalogue.
 */

const TABLE = "products" as const;

function rowToProduct(row: ProductRow): Product {
  const storedTitle = row.specs?.find((spec) => spec.label === SEO_TITLE_SPEC)?.value ?? null;
  const product: Product = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    seoTitle: null,
    brand: row.brand,
    price: Number(row.price),
    originalPrice: row.original_price != null ? Number(row.original_price) : null,
    currency: row.currency,
    conditionGrade: row.condition_grade,
    processor: row.processor,
    ram: row.ram,
    storage: row.storage,
    display: row.display,
    batteryHealth: row.battery_health,
    description: cleanStoredRichText(row.description),
    verdict: cleanStoredRichText(row.verdict),
    specs: (row.specs ?? []).filter((spec) => spec.label !== SEO_TITLE_SPEC),
    images: row.images ?? [],
    badges: row.badges ?? [],
    stock: row.stock,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  return { ...product, ...resolveTitles(product, storedTitle) };
}

function inputToInsert(input: ProductInput): ProductInsert {
  return {
    slug: input.slug,
    name: input.name,
    brand: input.brand,
    price: input.price,
    original_price: input.originalPrice ?? null,
    currency: input.currency,
    condition_grade: input.conditionGrade,
    processor: input.processor ?? null,
    ram: input.ram ?? null,
    storage: input.storage ?? null,
    display: input.display ?? null,
    battery_health: input.batteryHealth ?? null,
    // Rich text from the admin editor / API — sanitized before it is stored.
    description: cleanStoredRichText(sanitizeRichText(input.description)),
    verdict: cleanStoredRichText(sanitizeRichText(input.verdict)),
    // El título para Google viaja como una spec reservada (sin columna nueva).
    specs: [
      ...input.specs.filter((spec) => spec.label !== SEO_TITLE_SPEC),
      ...(input.seoTitle ? [{ label: SEO_TITLE_SPEC, value: input.seoTitle }] : []),
    ],
    images: input.images,
    badges: input.badges,
    stock: input.stock,
    is_active: input.isActive,
    is_featured: input.isFeatured,
  };
}

/* ----------------------------- Reads (public) ---------------------------- */

/** Active products for the storefront, featured first (deduped per request). */
export const getProducts = cache(async (): Promise<Product[]> => {
  const supabase = getPublicClient();
  if (!supabase) return sortForStorefront(fallbackProducts.filter((p) => p.isActive));

  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  return sortForStorefront((data ?? []).map(rowToProduct));
});

export async function getFeaturedProducts(limit = 3): Promise<Product[]> {
  const products = await getProducts();
  const featured = products.filter((p) => p.isFeatured);
  return (featured.length > 0 ? featured : products).slice(0, limit);
}

/** Deduped per request: generateMetadata and the page share one query. */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const supabase = getPublicClient();
  if (!supabase) return findFallbackBySlug(slug);

  const { data, error } = await supabase.from(TABLE).select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`No se pudo cargar el producto: ${error.message}`);
  return data ? rowToProduct(data) : null;
});

/** Other active products for the "you may also like" strip, same brand first. */
export async function getRelatedProducts(product: Pick<Product, "id" | "brand">, limit = 3): Promise<Product[]> {
  const products = await getProducts();
  const others = products.filter((p) => p.id !== product.id);
  const sameBrand = others.filter((p) => p.brand === product.brand);
  const rest = others.filter((p) => p.brand !== product.brand);
  return [...sameBrand, ...rest].slice(0, limit);
}

/**
 * Una laptop que cambió de dirección: los slugs terminan en un código de 8
 * cifras que no cambia, así que un enlace antiguo (Google, WhatsApp) se puede
 * llevar a la dirección actual en vez de dar 404.
 */
export async function findMovedSlug(slug: string): Promise<string | null> {
  const code = slug.match(/-\d{8}$/)?.[0];
  if (!code) return null;
  return (await getProducts()).find((p) => p.slug !== slug && p.slug.endsWith(code))?.slug ?? null;
}

/** Slugs for static params / sitemap generation. */
export async function getAllSlugs(): Promise<string[]> {
  const supabase = getPublicClient();
  if (!supabase) return fallbackProducts.map((p) => p.slug);

  const { data, error } = await supabase.from(TABLE).select("slug").eq("is_active", true);
  if (error) throw new Error(`No se pudieron cargar los slugs: ${error.message}`);
  return (data ?? []).map((row) => row.slug);
}

/* ------------------------- Reads (admin, all rows) ----------------------- */

export async function getAllProductsAdmin(): Promise<Product[]> {
  if (!isSupabaseAdminConfigured) return [...fallbackProducts];

  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  return (data ?? []).map(rowToProduct);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!isSupabaseAdminConfigured) return findFallbackById(id);

  const supabase = getAdminClient();
  const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`No se pudo cargar el producto: ${error.message}`);
  return data ? rowToProduct(data) : null;
}

/* ----------------------------- Writes (admin) ---------------------------- */

export async function createProduct(input: ProductInput): Promise<Product> {
  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from(TABLE)
    .insert(inputToInsert(input))
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return rowToProduct(data);
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  const supabase = getAdminClient();
  // Quien actualiza por la API sin mandar seoTitle no borra el que ya había.
  const seoTitle = input.seoTitle === undefined ? (await getProductById(id))?.seoTitle : input.seoTitle;
  const { data, error } = await supabase
    .from(TABLE)
    .update({ ...inputToInsert({ ...input, seoTitle }), updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return rowToProduct(data);
}

export async function deleteProduct(id: string): Promise<void> {
  const supabase = getAdminClient();
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/** Whether storefront reads are hitting Supabase (vs. fallback demo data). */
export function isUsingLiveData(): boolean {
  return isSupabaseConfigured;
}

/**
 * Mark a product as sold out (stock 0) without hiding it, and drop the
 * "en camino" badge so the storefront shows it as Agotada.
 */
export async function markProductSoldOut(id: string): Promise<void> {
  const supabase = getAdminClient();
  const { data, error: readError } = await supabase.from(TABLE).select("badges").eq("id", id).maybeSingle();
  if (readError) throw readError;
  const badges = ((data?.badges as string[] | null) ?? []).filter((b) => b.trim().toUpperCase() !== IN_TRANSIT_BADGE);
  const { error } = await supabase.from(TABLE).update({ stock: 0, badges }).eq("id", id);
  if (error) throw error;
}

/** Quick edits from the admin list (visible, featured, stock, price) without the full form. */
export async function patchProduct(
  id: string,
  patch: Partial<{ is_active: boolean; is_featured: boolean; stock: number; price: number }>,
): Promise<{ slug: string }> {
  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from(TABLE)
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("slug")
    .single();
  if (error) throw new Error(error.message);
  return { slug: data.slug as string };
}
