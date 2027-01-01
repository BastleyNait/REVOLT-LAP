"use client";

import Image from "next/image";
import { giftLeftLabel } from "@/lib/promo-gift";
import { SideTab } from "./SideTab";

/** Pestaña lateral del Xiaomi Tag de regalo (ficha de laptop). */
export function GiftTab({ left }: { left: number | null }) {
  return (
    <SideTab
      id="regalo-xiaomi"
      label="Regalo: Xiaomi Tag"
      tabClassName="bg-[linear-gradient(160deg,rgb(18_180_128/0.35),rgb(8_30_22))] text-white"
      tab={
        <>
          <span className="relative h-7 w-5">
            <Image src="/promo/xiaomi-tag.webp" alt="" fill sizes="20px" className="object-contain drop-shadow-[0_3px_6px_rgb(0_0_0/0.6)]" />
          </span>
          <span className="text-[0.6rem] font-extrabold uppercase tracking-wider text-primary">Gratis</span>
        </>
      }
    >
      {() => (
        <>
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-primary">Regalo por Navidad</p>
          <p className="mt-1 text-base font-extrabold leading-snug">Tu laptop viene con un Xiaomi Tag</p>
          <p className="mt-1 text-sm leading-snug text-on-surface-variant">Ubica tu laptop, mochila o llaves desde el celular.</p>
          <p className="mt-2 text-sm font-bold text-[#f6d48a]">{giftLeftLabel(left, "")}</p>
        </>
      )}
    </SideTab>
  );
}
