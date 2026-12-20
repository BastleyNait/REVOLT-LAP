import type { ReactNode } from "react";

/**
 * Columna fija al borde derecho donde viven las pestañitas de promos. Solo
 * desde `md`: en teléfonos tapaban fotos y botones; ahí la promo va dentro de
 * la página (franja en el inicio, chip en la ficha, cupón en cada tarjeta).
 */
export function SideTabStack({ children, mobileBottom = "calc(6.75rem+env(safe-area-inset-bottom,0px))" }: { children: ReactNode; mobileBottom?: string }) {
  return (
    <div
      style={{ ["--tabs-bottom" as string]: mobileBottom.replace(/\+/g, " + ") }}
      className="pointer-events-none fixed bottom-[var(--tabs-bottom)] right-0 z-[45] hidden flex-col items-end gap-2 md:flex md:bottom-auto md:top-[42%]"
    >
      {children}
    </div>
  );
}
