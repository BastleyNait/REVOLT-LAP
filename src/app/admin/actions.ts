"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ZodError } from "zod";
import { productInputFromFormData, productInputSchema } from "@/lib/validators/product";
import { createProduct, deleteProduct, markProductSoldOut, patchProduct, updateProduct } from "@/lib/repositories/products";
import { isAuthed } from "@/lib/auth/admin";
import { ADMIN_COOKIE } from "@/lib/auth/token";
import { deleteImageByPublicUrl, listImages } from "@/lib/r2/upload";
import { isR2Configured } from "@/lib/r2/client";

export interface ActionState {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, any>;
  /** Set when "Guardar" kept the editor open; changes on every save. */
  savedAt?: number;
}

function zodToFieldErrors(error: ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

function extractFormValues(formData: FormData): Record<string, any> {
  return {
    name: formData.get("name") as string,
    seoTitle: formData.get("seoTitle") as string,
    slug: formData.get("slug") as string,
    brand: formData.get("brand") as string,
    price: formData.get("price") as string,
    originalPrice: formData.get("originalPrice") as string,
    currency: formData.get("currency") as string,
    conditionGrade: formData.get("conditionGrade") as string,
    processor: formData.get("processor") as string,
    ram: formData.get("ram") as string,
    storage: formData.get("storage") as string,
    display: formData.get("display") as string,
    batteryHealth: formData.get("batteryHealth") as string,
    description: formData.get("description") as string,
    verdict: formData.get("verdict") as string,
    images: formData.get("images") as string,
    badges: formData.get("badges") as string,
    specs: formData.get("specs") as string,
    stock: formData.get("stock") as string,
    isActive: formData.get("isActive") !== null,
    isFeatured: formData.get("isFeatured") !== null,
    inTransit: formData.get("inTransit") !== null,
  };
}

/**
 * A product change touches the home, the catalogue, every landing, its own
 * page, the sitemap and the feed: invalidate the whole site at once. Pages
 * regenerate lazily on their next visit, so this costs one write per page
 * actually visited afterwards, not one per page.
 */
function revalidateStorefront(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed/google-merchant.xml");
  if (slug) revalidatePath(`/laptops/${slug}`);
}

/**
 * Clean up R2 images that are no longer referenced by the product.
 * Compares the old image URLs with the new ones and deletes orphans.
 */
async function cleanupOrphanedImages(oldUrls: string[], newUrls: string[]): Promise<void> {
  if (!isR2Configured) return;

  const toDelete = oldUrls.filter((url) => !newUrls.includes(url));
  await Promise.all(toDelete.map((url) => deleteImageByPublicUrl(url).catch(() => {})));
}

/**
 * Delete all R2 images associated with a product when it's being removed.
 */
async function deleteProductImages(imageUrls: string[]): Promise<void> {
  if (!isR2Configured) return;
  await Promise.all(
    imageUrls.map((url) => deleteImageByPublicUrl(url).catch(() => {})),
  );
}

export async function createProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAuthed())) return { ok: false, error: "No autorizado. Inicia sesión de nuevo." };

  const parsed = productInputSchema.safeParse(productInputFromFormData(formData));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: zodToFieldErrors(parsed.error), values: extractFormValues(formData) };
  }

  try {
    await createProduct(parsed.data);
  } catch (error) {
    return { ok: false, error: (error as Error).message, values: extractFormValues(formData) };
  }

  revalidateStorefront(parsed.data.slug);
  redirect("/admin?status=created");
}

export async function updateProductAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await isAuthed())) return { ok: false, error: "No autorizado. Inicia sesión de nuevo." };

  const parsed = productInputSchema.safeParse(productInputFromFormData(formData));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: zodToFieldErrors(parsed.error), values: extractFormValues(formData) };
  }

  try {
    // Get current product to track old images for cleanup
    const { getProductById } = await import("@/lib/repositories/products");
    const current = await getProductById(id);
    const oldImages = current?.images ?? [];

    await updateProduct(id, parsed.data);

    // Clean up orphaned R2 images
    await cleanupOrphanedImages(oldImages, parsed.data.images);
  } catch (error) {
    return { ok: false, error: (error as Error).message, values: extractFormValues(formData) };
  }

  revalidateStorefront(parsed.data.slug);
  // "Guardar" (intent=stay) deja el editor abierto; "Guardar y volver" va a la lista.
  if (formData.get("intent") === "stay") return { ok: true, savedAt: Date.now() };
  redirect("/admin?status=updated");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  if (!(await isAuthed())) redirect("/admin/login?redirect=/admin");

  const id = String(formData.get("id") ?? "");
  if (id) {
    try {
      // Get product images before deleting
      const { getProductById } = await import("@/lib/repositories/products");
      const product = await getProductById(id);

      await deleteProduct(id);

      // Delete associated R2 images
      if (product?.images?.length) {
        await deleteProductImages(product.images);
      }
    } catch {
      redirect("/admin?status=delete-error");
    }
  }

  revalidateStorefront();
  redirect("/admin?status=deleted");
}

/**
 * Cambios rápidos desde la lista del inventario: mostrar/ocultar, destacar,
 * ajustar stock o precio, o marcar vendida, sin abrir el formulario completo.
 */
export async function quickProductAction(formData: FormData): Promise<void> {
  if (!(await isAuthed())) redirect("/admin/login?redirect=/admin");

  const id = String(formData.get("id") ?? "");
  const op = String(formData.get("op") ?? "");
  const current = formData.get("current") === "true";
  const stock = Number(formData.get("stock") ?? 0);
  if (!id) return;

  let slug: string | undefined;
  if (op === "sold-out") {
    await markProductSoldOut(id);
  } else if (op === "active") {
    ({ slug } = await patchProduct(id, { is_active: !current }));
  } else if (op === "featured") {
    ({ slug } = await patchProduct(id, { is_featured: !current }));
  } else if (op === "stock" && Number.isInteger(stock) && stock >= 0 && stock <= 999) {
    ({ slug } = await patchProduct(id, { stock }));
  } else if (op === "price") {
    // "1,750" o "1750.50": se aceptan comas de miles y punto decimal.
    const price = Number(String(formData.get("price") ?? "").replace(/[,\s]/g, ""));
    if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) return;
    ({ slug } = await patchProduct(id, { price: Math.round(price * 100) / 100 }));
  } else {
    return;
  }
  revalidateStorefront(slug);
  revalidatePath("/admin");
}

export async function logoutAction(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
