"use client";

import { useActionState, useState } from "react";
import { saveCardStyleAction, type CouponFormState } from "./actions";
import type { CardStyle } from "@/lib/repositories/settings";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

const OPTIONS: { value: CardStyle; title: string; body: string }[] = [
  {
    value: "compact",
    title: "Compacta",
    body: "La imagen completa, con sus especificaciones, y solo nombre, precio y estado. Tarjetas más bajas. Para imágenes promocionales.",
  },
  {
    value: "full",
    title: "Completa",
    body: "Foto de la laptop y la lista de procesador, RAM y almacenamiento debajo. Para fotos simples sin especificaciones.",
  },
];

export function CardStyleForm({ current }: { current: CardStyle }) {
  const [state, action, pending] = useActionState<CouponFormState, FormData>(saveCardStyleAction, { status: "idle" });
  const [value, setValue] = useState<CardStyle>(current);

  return (
    <form action={action} className="space-y-5">
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Diseño de las tarjetas</legend>
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-2xl border p-4 transition-colors",
              value === option.value ? "border-primary/60 bg-primary/10" : "border-white/12 hover:border-white/25",
            )}
          >
            <span className="flex items-center gap-2.5">
              <input
                type="radio"
                name="cardStyle"
                value={option.value}
                checked={value === option.value}
                onChange={() => setValue(option.value)}
                className="h-4 w-4 accent-[#12B480]"
              />
              <span className="font-bold">{option.title}</span>
            </span>
            <span className="mt-1.5 block text-sm leading-relaxed text-on-surface-variant">{option.body}</span>
          </label>
        ))}
      </fieldset>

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
