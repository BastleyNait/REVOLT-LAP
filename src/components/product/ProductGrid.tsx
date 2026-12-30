import type { Product } from "@/lib/types/product";
import { availability } from "@/lib/types/product";
import { ProductCard, SoldCard } from "./ProductCard";
import { CatalogFilter } from "./CatalogFilter";
import { siteConfig } from "@/lib/config/site";

/**
 * Server-rendered catalogue grid. Functional UI: no scroll animations.
 * `filterable` adds the availability filter (home page catalogue).
 */
export function ProductGrid({ products, filterable = false }: { products: Product[]; filterable?: boolean }) {
  if (products.length === 0) {
    return (
      <div className="glass rounded-3xl p-12 text-center">
        <p className="text-lg font-semibold text-on-surface-variant">{siteConfig.home.inventory.empty}</p>
      </div>
    );
  }

  if (filterable) {
    return (
      <CatalogFilter
        items={products.map((product) => ({
          id: product.id,
          availability: availability(product),
          card: <ProductCard product={product} />,
          mini: availability(product) === "sold-out" ? <SoldCard product={product} /> : undefined,
        }))}
      />
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 wide:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="h-full">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
