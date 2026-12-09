"use client";

import { useActionState, useState } from "react";
import { saveGiftPromoAction, type CouponFormState } from "./actions";
import { buttonClasses } from "@/components/ui/Button";
import type { GiftPromo } from "@/lib/promo/gift";

export function GiftPromoForm({ current }: { current: GiftPromo }) {
  const [state, action, pending] = useActionState<CouponFormState, FormData>(saveGiftPromoAction, { status: "idle" });
  const [enabled, setEnabled] = useState(current.enabled);

  return (
    <form action={action} className="space-y-5">
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/12 p-4 transition-colors hover:border-white/25">
        <input
          type="checkbox"
          name="giftPromo"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#12B480]"
        />
        <span>
          <span className="font-bold">Mostrar «Xiaomi Tag de regalo» en la tienda</span>
          <span className="mt-1 block text-sm leading-relaxed text-on-surface-variant">
            Aparece como aviso en la tienda, en las garantías de cada laptop y en el mensaje de WhatsApp.
          </span>
        </span>
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Válida hasta (opcional)</span>
        <span className="mt-1 block text-sm text-on-surface-variant">
          Se muestra al cliente («Válida hasta el 31 de diciembre») y la promo se oculta sola al día siguiente. Vacío = sin fecha.
        </span>
        <input
          type="date"
          name="giftPromoUntil"
          defaultValue={current.until ?? ""}
          className="mt-2 min-h-12 rounded-2xl border border-white/12 bg-black/35 px-4 text-base [color-scheme:dark] focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </label>

      {state.status !== "idle" ? (
        <p
          className={`rounded-2xl border p-3 text-sm font-semibold ${state.status === "ok" ? "border-primary/40 bg-primary/10 text-primary" : "border-error/40 bg-error/10 text-error"}`}
        >
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={buttonClasses({ variant: "primary", size: "md", className: "min-h-12 disabled:opacity-60" })}>
        {pending ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
