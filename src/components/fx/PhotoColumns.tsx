import "./photo-columns.css";
import Image from "next/image";
import type { Product } from "@/lib/types/product";
import { availability } from "@/lib/types/product";

/** Real photos of the inventory (no flyers), laptops for sale first. */
export function inventoryPhotos(products: Product[], max = 12): string[] {
  const ordered = [...products].sort((a, b) => Number(availability(a) === "sold-out") - Number(availability(b) === "sold-out"));
  const reals = ordered.map((p) => p.images.filter((src, i) => i > 0 && !/flyer/i.test(src)));
  return [...reals.map((r) => r[0]), ...reals.map((r) => r[1])].filter(Boolean).slice(0, max);
}

/** Decorative: three columns that drift apart with the scroll. Place it inside a <Scene>. */
export function PhotoColumns({ photos }: { photos: string[] }) {
  return (
    <div aria-hidden className="pc-cols">
      {[0, 1, 2].map((c) => (
        <div key={c} className="pc-cols__col">
          {photos
            .filter((_, i) => i % 3 === c)
            .map((src) => (
              <span key={src} className="pc-cols__img">
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 15vw, 30vw" className="object-cover" />
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}
