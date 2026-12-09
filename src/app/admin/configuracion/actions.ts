"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { isAuthed } from "@/lib/auth/admin";
import { formatGiftDay as formatDay } from "@/lib/promo/gift";
import { COUPON_MAX, COUPON_MIN, SETTINGS_TAG, saveCardStyle, saveCouponPen, saveGiftPromo, type CardStyle } from "@/lib/repositories/settings";

const isCardStyle = (v: string): v is CardStyle => v === "full" || v === "compact";

export interface CouponFormState {
  status: "idle" | "ok" | "error";
  message?: string;
}

export async function saveCouponAction(_prev: CouponFormState, formData: FormData): Promise<CouponFormState> {
  if (!(await isAuthed())) return { status: "error", message: "No autorizado" };
  const value = Number(String(formData.get("couponPen") ?? "").replace(",", "."));
  if (!Number.isInteger(value) || value < COUPON_MIN || value > COUPON_MAX) {
    return { status: "error", message: `Escribe un monto entero entre S/ ${COUPON_MIN} y S/ ${COUPON_MAX}.` };
  }
  try {
    await saveCouponPen(value);
  } catch (error) {
    console.error("save coupon", error);
    return { status: "error", message: "No se pudo guardar. ¿Ejecutaste supabase/settings.sql en Supabase?" };
  }
  // Every page that shows the coupon (cards, product pages, toasts) refreshes now.
  revalidateTag(SETTINGS_TAG, "max");
  revalidatePath("/", "layout");
  return { status: "ok", message: `Listo: el cupón ahora es de S/ ${value}.` };
}

export async function saveCardStyleAction(_prev: CouponFormState, formData: FormData): Promise<CouponFormState> {
  if (!(await isAuthed())) return { status: "error", message: "No autorizado" };
  const value = String(formData.get("cardStyle") ?? "");
  if (!isCardStyle(value)) return { status: "error", message: "Elige un diseño." };
  try {
    await saveCardStyle(value);
  } catch (error) {
    console.error("save card style", error);
    return { status: "error", message: "No se pudo guardar. ¿Ejecutaste supabase/settings.sql en Supabase?" };
  }
  revalidateTag(SETTINGS_TAG, "max");
  revalidatePath("/", "layout");
  return { status: "ok", message: value === "compact" ? "Listo: el catálogo usa la tarjeta compacta." : "Listo: el catálogo usa la tarjeta completa." };
}

export async function saveGiftPromoAction(_prev: CouponFormState, formData: FormData): Promise<CouponFormState> {
  if (!(await isAuthed())) return { status: "error", message: "No autorizado" };
  const enabled = formData.get("giftPromo") === "on";
  const rawUntil = String(formData.get("giftPromoUntil") ?? "").trim();
  if (rawUntil && !/^\d{4}-\d{2}-\d{2}$/.test(rawUntil)) return { status: "error", message: "Fecha de fin no válida." };
  const until = rawUntil || null;
  try {
    await saveGiftPromo({ enabled, until });
  } catch (error) {
    console.error("save gift promo", error);
    return { status: "error", message: "No se pudo guardar. ¿Ejecutaste supabase/settings.sql en Supabase?" };
  }
  revalidateTag(SETTINGS_TAG, "max");
  revalidatePath("/", "layout");
  if (!enabled) return { status: "ok", message: "Promoción desactivada." };
  return {
    status: "ok",
    message: until ? `Promoción activada hasta el ${formatDay(until)} (se oculta sola después).` : "Promoción activada: ya se muestra en la tienda.",
  };
}

