import Image from "next/image";
import { getGiftPromo } from "@/lib/repositories/settings";

/**
 * Promo de Navidad (Xiaomi Tag de regalo) como franja dentro de la página, en
 * lugar de la ventana emergente que tapaba todo a los pocos segundos. Se
 * enciende y apaga con el mismo interruptor de /admin/configuracion.
 * El texto es el mismo del banner de la promo.
 */
export async function GiftStrip({ className }: { className?: string }) {
  if (!(await getGiftPromo())) return null;
  return (
    <aside
      aria-label="Promoción por Navidad"
      className={`flex items-center gap-3.5 rounded-2xl border border-primary/30 bg-[linear-gradient(110deg,rgb(18_180_128/0.18),rgb(8_30_22/0.6)_60%)] px-4 py-3 md:gap-5 md:px-6 md:py-4 ${className ?? ""}`}
    >
      <span className="relative h-11 w-8 shrink-0 md:h-14 md:w-10">
        <Image src="/promo/xiaomi-tag.webp" alt="" fill sizes="40px" className="object-contain drop-shadow-[0_4px_8px_rgb(0_0_0/0.6)]" />
      </span>
      <p className="min-w-0 text-sm leading-snug md:text-base">
        <span className="block text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-primary">Regalo por Navidad</span>
        <strong className="font-extrabold text-white">Tu laptop viene con un Xiaomi Tag.</strong>{" "}
        <span className="text-white/75">Gratis con cada compra, en stock o en preventa: ubica tu laptop, mochila o llaves desde el celular.</span>
      </p>
    </aside>
  );
}
