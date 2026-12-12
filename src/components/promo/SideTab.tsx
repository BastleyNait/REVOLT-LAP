"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Pestañita pegada al borde derecho que se mueve un poco ("tic, tic") para
 * llamar la atención sin tapar la página. Al tocarla abre un panel pequeño a
 * su izquierda. Deja de moverse cuando ya se abrió en esta visita.
 */
export function SideTab({
  id,
  label,
  tab,
  tabClassName,
  children,
}: {
  id: string;
  /** Nombre accesible de la pestaña, p. ej. "Cupón de S/ 100". */
  label: string;
  tab: ReactNode;
  tabClassName: string;
  /** Contenido del panel; recibe `close` para los botones de acción. */
  children: (close: () => void) => ReactNode;
}) {
  const storageKey = `side-tab:${id}`;
  const [open, setOpen] = useState(false);
  const [tic, setTic] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey) === "1") setTic(false);
    } catch {
      // se mueve igual
    }
  }, [storageKey]);

  const close = useCallback(() => setOpen(false), []);

  const toggle = () => {
    setOpen((value) => !value);
    setTic(false);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // sin sessionStorage
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      btnRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const panelId = `${id}-panel`;

  return (
    <div ref={rootRef} className="side-tab pointer-events-auto relative flex items-center">
      <div
        id={panelId}
        role="region"
        aria-label={label}
        aria-hidden={!open}
        inert={!open}
        className="pointer-events-none absolute bottom-0 right-[calc(100%+0.5rem)] w-[min(18.5rem,calc(100vw-6rem))] md:bottom-auto md:top-1/2 md:-translate-y-1/2"
      >
        <div data-open={open} className="side-tab__panel pointer-events-auto relative rounded-2xl border border-white/10 bg-surface-container-high p-4 pr-10 text-on-surface shadow-[0_20px_50px_-12px_rgb(0_0_0/0.8)]">
          {children(close)}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              btnRef.current?.focus();
            }}
            aria-label="Cerrar"
            className="absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-white/10 hover:text-on-surface"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        data-tic={tic && !open}
        className={cn(
          "side-tab__btn flex min-h-[3.75rem] w-[3.6rem] flex-col items-center justify-center gap-0.5 rounded-l-2xl border border-r-0 py-2 pl-1 shadow-[0_10px_24px_-6px_rgb(0_0_0/0.7)] transition-[filter,width] duration-200 hover:w-[3.9rem] hover:brightness-110",
          tabClassName,
        )}
      >
        {tab}
      </button>
    </div>
  );
}
