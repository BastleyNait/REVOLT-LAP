import Image from "next/image";
import { giftLeftLabel } from "@/lib/promo-gift";
import { cn } from "@/lib/utils/cn";

/**
 * Promo del Xiaomi Tag como franja delgada dentro de la página (teléfonos).
 * En PC sigue la ventana con la imagen navideña. Se enciende y apaga con el
 * interruptor de /admin/configuracion (quien la usa decide si mostrarla).
 */
export function GiftStrip({ className, left }: { className?: string; left: number | null }) {
  return (
    <aside
      aria-label="Promoción por Navidad"
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border border-primary/30 bg-[linear-gradient(110deg,rgb(18_180_128/0.2),rgb(8_30_22/0.55)_65%)] py-2.5 pl-3 pr-4",
        className,
      )}
    >
      <span className="relative h-10 w-7 shrink-0">
        <Image src="/promo/xiaomi-tag.webp" alt="" fill sizes="28px" className="object-contain drop-shadow-[0_4px_8px_rgb(0_0_0/0.6)]" />
      </span>
      <p className="min-w-0 flex-1 text-sm leading-snug">
        <strong className="font-extrabold text-white">Xiaomi Tag de regalo</strong>
        <span className="block text-xs text-white/70">
          Con cada laptop · <b className="font-bold text-[#f6d48a]">{giftLeftLabel(left, "").toLowerCase()}</b>
        </span>
      </p>
      <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-[0.6875rem] font-extrabold uppercase tracking-wider text-on-primary">Gratis</span>
    </aside>
  );
}
