import { ProductForm } from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/repositories/products";
import type { Product } from "@/lib/types/product";
import { createProductAction } from "../actions";

export const metadata = { title: "Nuevo producto" };
export const dynamic = "force-dynamic";

/**
 * `?from=<id>` duplica una laptop: copia specs, precio y textos, pero no las
 * fotos (cada producto borra las suyas al eliminarse) ni la URL. Sale oculta
 * para revisarla antes de publicarla.
 */
async function draftFrom(id: string | undefined): Promise<Product | undefined> {
  if (!id) return undefined;
  const source = await getProductById(id).catch(() => null);
  if (!source) return undefined;
  return { ...source, id: "", name: `${source.name} (copia)`, slug: "", images: [], stock: 1, isActive: false, isFeatured: false };
}

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const draft = await draftFrom(from);
  return (
    <div className="space-y-8">
      <h1 className="font-display-lg text-3xl font-black tracking-tight">{draft ? "Duplicar producto" : "Nuevo producto"}</h1>
      {draft ? (
        <p className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm font-semibold text-primary">
          Copia creada oculta y sin fotos: sube las fotos, ajusta el nombre y márcala visible.
        </p>
      ) : null}
      <ProductForm action={createProductAction} product={draft} submitLabel="Crear producto" />
    </div>
  );
}
