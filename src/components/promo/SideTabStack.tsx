import type { ReactNode } from "react";

/** Columna fija al borde derecho donde viven las pestañitas de promos. */
export function SideTabStack({ children, mobileBottom = "calc(6.75rem+env(safe-area-inset-bottom,0px))" }: { children: ReactNode; mobileBottom?: string }) {
  return (
    <div
      style={{ ["--tabs-bottom" as string]: mobileBottom.replace(/\+/g, " + ") }}
      className="pointer-events-none fixed bottom-[var(--tabs-bottom)] right-0 z-[45] flex flex-col items-end gap-2 md:bottom-auto md:top-[42%]"
    >
      {children}
    </div>
  );
}
