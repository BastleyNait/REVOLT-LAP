"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { isAuthed } from "@/lib/auth/admin";
import { COUPON_MAX, COUPON_MIN, SETTINGS_TAG, saveCardStyle, saveCouponPen, saveGiftLeft, saveGiftPromo, type CardStyle } from "@/lib/repositories/settings";
import { GIFT_LEFT_MAX, giftLeftLabel } from "@/lib/promo-gift";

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
  const raw = String(formData.get("giftLeft") ?? "").trim();
  const left = raw === "" ? null : Number(raw);
  if (left !== null && (!Number.isInteger(left) || left < 1 || left > GIFT_LEFT_MAX)) {
    return { status: "error", message: `Escribe cuántos quedan (de 1 a ${GIFT_LEFT_MAX}) o déjalo vacío. Si ya no hay, desactiva la promoción.` };
  }
  try {
    await saveGiftLeft(left);
    await saveGiftPromo(enabled);
  } catch (error) {
    console.error("save gift promo", error);
    return { status: "error", message: "No se pudo guardar. ¿Ejecutaste supabase/settings.sql en Supabase?" };
  }
  revalidateTag(SETTINGS_TAG, "max");
  revalidatePath("/", "layout");
  return { status: "ok", message: enabled ? `Promoción activada. La tienda dice: «${giftLeftLabel(left)}».` : "Promoción desactivada." };
}
