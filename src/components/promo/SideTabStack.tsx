import type { ReactNode } from "react";

/**
 * Columna fija al borde derecho donde viven las pestañitas de promos. Solo
 * desde `md`: en teléfonos tapaban fotos y el botón "Ver laptop", y la misma
 * información ya está en la página (franja del Xiaomi Tag, cupón en cada
 * tarjeta en preventa y en la ficha).
 */
export function SideTabStack({ children, mobileBottom = "calc(6.75rem+env(safe-area-inset-bottom,0px))" }: { children: ReactNode; mobileBottom?: string }) {
  return (
    <div
      style={{ ["--tabs-bottom" as string]: mobileBottom.replace(/\+/g, " + ") }}
      className="pointer-events-none fixed bottom-[var(--tabs-bottom)] right-0 z-[45] hidden flex-col md:flex items-end gap-2 md:bottom-auto md:top-[42%]"
    >
      {children}
    </div>
  );
}
