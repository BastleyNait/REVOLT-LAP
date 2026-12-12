"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { SideTab } from "./SideTab";

/** Pestaña del cupón de preventa fuera de la ficha: lleva al catálogo. */
export function CouponTab({ coupon }: { coupon: string }) {
  const onHome = usePathname() === "/";
  return (
    <SideTab
      id="reserva-cupon-general"
      label={`Cupón de ${coupon} en laptops en preventa`}
      tabClassName="border-white/20 bg-[linear-gradient(160deg,#ffa24a_0%,#f2701a_55%,#d94f0a_100%)] text-white"
      tab={
        <>
          <Icon name="deal" className="text-base" />
          <span className="whitespace-nowrap font-display text-[0.8rem] font-extrabold leading-none tracking-tight">-{coupon.replace(/\s/g, "")}</span>
        </>
      }
    >
      {(close) => (
        <>
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-deal">Cupón de preventa</p>
          <p className="mt-1 text-base font-extrabold leading-snug">Ahorra {coupon} reservando</p>
          <p className="mt-1 text-sm leading-snug text-on-surface-variant">En laptops en preventa, antes de que lleguen.</p>
          <a
            href={onHome ? "#laptops" : "/#laptops"}
            onClick={close}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-deal-strong px-4 text-sm font-bold text-white transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]"
          >
            Ver laptops <Icon name="arrow" />
          </a>
        </>
      )}
    </SideTab>
  );
}
