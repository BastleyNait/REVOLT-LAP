import Image from "next/image";
import { Gift } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Promo navideña: cada laptop se entrega con un rastreador Xiaomi Tag. Se
 * enciende/apaga en /admin/configuracion (getGiftPromo).
 */
export const GIFT = {
  name: "Xiaomi Tag",
  image: "/promo/xiaomi-tag.webp",
  /** Para qué sirve, en una línea. */
  pitch: "Un rastreador para encontrar tu laptop, mochila o llaves desde el celular.",
};

/** Línea en cada tarjeta del catálogo, bajo el estado de stock. */
export function GiftRibbon({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex w-fit items-center gap-1.5 rounded-full border border-[#e0485e]/30 bg-[#e0485e]/10 px-3 py-1 text-xs font-bold text-[#ffb3be]",
        className,
      )}
    >
      <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden />
      Incluye {GIFT.name} de regalo
    </p>
  );
}

/** Banner de la portada, sobre el catálogo. */
export function GiftPromoBanner() {
  return (
    <aside
      aria-labelledby="promo-regalo"
      className="relative isolate flex items-center gap-4 overflow-hidden rounded-[1.75rem] border border-[#e0485e]/30 p-4 pr-3 sm:gap-6 sm:p-6 md:p-7 [background:radial-gradient(ellipse_at_0%_50%,rgb(224_72_94/0.22),transparent_60%),linear-gradient(120deg,rgb(18_180_128/0.10),transparent_60%),rgb(255_255_255/0.03)]"
    >
      <div className="relative h-24 w-[4.5rem] shrink-0 sm:h-28 sm:w-[5.25rem] md:h-32 md:w-24">
        <Image src={GIFT.image} alt={`Rastreador ${GIFT.name}`} fill sizes="96px" className="object-contain drop-shadow-[0_10px_18px_rgb(0_0_0/0.5)]" />
      </div>
      <div className="min-w-0">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#ff8a9a]">
          <Gift className="h-3.5 w-3.5" aria-hidden /> Promo de Navidad
        </p>
        <h2 id="promo-regalo" className="mt-1.5 text-lg font-extrabold leading-tight sm:text-xl md:text-2xl">
          Cada laptop viene con un {GIFT.name} de regalo
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-on-surface-variant md:text-base">{GIFT.pitch}</p>
      </div>
    </aside>
  );
}

/** Tarjeta dentro del bloque de compra de la ficha. */
export function GiftPromoCard({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3.5 rounded-2xl border border-[#e0485e]/30 bg-[#e0485e]/[0.08] p-3.5", className)}>
      <div className="relative h-14 w-10 shrink-0">
        <Image src={GIFT.image} alt="" fill sizes="40px" className="object-contain" />
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-bold text-on-background">
          <Gift className="h-4 w-4 shrink-0 text-[#ff8a9a]" aria-hidden />
          De regalo por Navidad: un {GIFT.name}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">{GIFT.pitch}</p>
      </div>
    </div>
  );
}
