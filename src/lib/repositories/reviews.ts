import "server-only";
import { randomBytes } from "crypto";
import { getAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/env";
import type { ReviewRow } from "@/lib/types/database";

/**
 * Verified reviews. A row starts as an invite when the shipment PDF is made
 * (its token goes in the letter's QR) and becomes a review when the buyer
 * submits /opinar/<token> — once. Every query runs with the service role on
 * the server: tokens never reach the public API.
 */

export const reviewsEnabled = isSupabaseAdminConfigured;

export interface PublicReview {
  id: string;
  rating: number;
  comment: string;
  author: string;
  laptop: string;
  city: string;
  date: string;
}

export interface ReviewSummary {
  count: number;
  average: number;
  items: PublicReview[];
}

const EMPTY: ReviewSummary = { count: 0, average: 0, items: [] };

/** "María Fernanda Quispe" → "María Q." (shown by default; the buyer can edit it). */
export function displayName(full: string): string {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Cliente REVOLT";
  const last = parts.length > 2 ? parts[parts.length - 2] : parts[1];
  return last ? `${parts[0]} ${last[0].toUpperCase()}.` : parts[0];
}

function toPublic(row: ReviewRow): PublicReview {
  return {
    id: row.id,
    rating: row.rating ?? 5,
    comment: row.comment ?? "",
    author: row.author_name || displayName(row.customer_name),
    laptop: row.laptop,
    city: row.city,
    date: row.submitted_at ?? row.created_at,
  };
}

/**
 * Create the invite for an order, or reuse it (same order = same QR, so a
 * reprinted PDF keeps working). Returns its token.
 */
export async function upsertInvite(input: { orderCode: string; customerName: string; laptop: string; city: string }): Promise<string> {
  const db = getAdminClient();
  const { data: existing, error: readError } = await db
    .from("reviews")
    .select("token, submitted_at")
    .eq("order_code", input.orderCode)
    .maybeSingle();
  if (readError) throw readError;

  if (existing) {
    // Details can still be corrected while the buyer hasn't reviewed.
    if (!existing.submitted_at) {
      await db
        .from("reviews")
        .update({ customer_name: input.customerName, laptop: input.laptop, city: input.city })
        .eq("order_code", input.orderCode);
    }
    return existing.token;
  }

  const token = randomBytes(16).toString("base64url");
  const { error } = await db.from("reviews").insert({
    token,
    order_code: input.orderCode,
    customer_name: input.customerName,
    laptop: input.laptop,
    city: input.city,
  });
  if (error) throw error;
  return token;
}

export async function getInvite(token: string): Promise<ReviewRow | null> {
  if (!reviewsEnabled || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const { data } = await getAdminClient().from("reviews").select("*").eq("token", token).maybeSingle();
  return data ?? null;
}

/** Store the review. Atomic: only succeeds while the invite is still unused. */
export async function submitReview(
  token: string,
  review: { rating: number; comment: string; author: string },
): Promise<"ok" | "used" | "not-found"> {
  const db = getAdminClient();
  const { data, error } = await db
    .from("reviews")
    .update({
      rating: review.rating,
      comment: review.comment,
      author_name: review.author,
      submitted_at: new Date().toISOString(),
    })
    .eq("token", token)
    .is("submitted_at", null)
    .select("id");
  if (error) throw error;
  if (data?.length) return "ok";
  const invite = await getInvite(token);
  return invite ? "used" : "not-found";
}

/**
 * Opiniones del enlace general para clientes anteriores (compras sin PDF ni
 * QR propio). Como cualquiera con el enlace puede usarlo, entran OCULTAS:
 * se publican cuando las apruebas en /admin/opiniones. El prefijo GEN- las
 * distingue y nunca choca con los códigos de /envios (REV-...).
 */
export const OPEN_REVIEW_PREFIX = "GEN-";

export async function submitOpenReview(review: {
  rating: number;
  comment: string;
  author: string;
  laptop: string;
}): Promise<void> {
  const { error } = await getAdminClient().from("reviews").insert({
    token: randomBytes(16).toString("base64url"),
    order_code: `${OPEN_REVIEW_PREFIX}${randomBytes(5).toString("hex").toUpperCase()}`,
    customer_name: review.author,
    author_name: review.author,
    laptop: review.laptop,
    city: "",
    rating: review.rating,
    comment: review.comment,
    submitted_at: new Date().toISOString(),
    is_visible: false,
  });
  if (error) throw error;
}

/** Published reviews for the storefront, newest first, plus the average. */
export async function getPublicReviews(limit = 50): Promise<ReviewSummary> {
  if (!reviewsEnabled) return EMPTY;
  // Las páginas públicas son ISR (se guardan hasta 24 h). Antes, un fallo
  // pasajero de Supabase devolvía "0 opiniones" y esa versión sin opiniones
  // quedaba publicada todo el día. Ahora se reintenta y, si sigue fallando, se
  // lanza el error como con los productos: Next conserva la última versión buena.
  let lastError = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    try {
      const { data, error } = await getAdminClient()
        .from("reviews")
        .select("*")
        .not("submitted_at", "is", null)
        .eq("is_visible", true)
        .order("submitted_at", { ascending: false });
      if (error || !data) {
        lastError = error?.message ?? "sin datos";
        continue;
      }
      const count = data.length;
      const average = count ? data.reduce((sum, row) => sum + (row.rating ?? 0), 0) / count : 0;
      return { count, average, items: data.slice(0, limit).map(toPublic) };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }
  console.error(`[reviews] No se pudieron cargar las opiniones: ${lastError}`);
  throw new Error(`No se pudieron cargar las opiniones: ${lastError}`);
}

/** Every invite and review, for the admin. */
export async function listReviewsForAdmin(): Promise<ReviewRow[]> {
  if (!reviewsEnabled) return [];
  const { data } = await getAdminClient().from("reviews").select("*").order("created_at", { ascending: false });
  return data ?? [];
}

export async function setReviewVisibility(id: string, visible: boolean) {
  const { error } = await getAdminClient().from("reviews").update({ is_visible: visible }).eq("id", id);
  if (error) throw error;
}

export async function deleteReview(id: string) {
  const { error } = await getAdminClient().from("reviews").delete().eq("id", id);
  if (error) throw error;
}
