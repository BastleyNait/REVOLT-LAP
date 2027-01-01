"use client";

import { useActionState, useState } from "react";
import { saveGiftPromoAction, type CouponFormState } from "./actions";
import { buttonClasses } from "@/components/ui/Button";
import { GIFT_LEFT_MAX, giftLeftLabel } from "@/lib/promo-gift";

export function GiftPromoForm({ current, left }: { current: boolean; left: number | null }) {
  const [state, action, pending] = useActionState<CouponFormState, FormData>(saveGiftPromoAction, { status: "idle" });
  const [enabled, setEnabled] = useState(current);
  const [count, setCount] = useState(left === null ? "" : String(left));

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
            Ventana en la página de inicio (una vez por visita) y aviso en la ficha de cada laptop. Desactívalo cuando termine la campaña.
          </span>
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold tracking-wide">¿Cuántos Xiaomi Tag quedan? (opcional)</span>
        <input
          name="giftLeft"
          type="number"
          inputMode="numeric"
          min={1}
          max={GIFT_LEFT_MAX}
          step={1}
          value={count}
          onChange={(event) => setCount(event.target.value)}
          className="min-h-12 w-32 rounded-xl border border-outline-variant bg-surface-container-lowest/70 px-4 text-lg font-bold focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <span className="mt-1.5 block text-xs text-on-surface-variant">
          La tienda dirá: «{giftLeftLabel(Number(count) >= 1 ? Math.round(Number(count)) : null)}». Cámbialo cuando entregues uno.
        </span>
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
