"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** La ficha de laptop pinta sus propias pestañas (con el cupón de esa laptop). */
export function HideOnProduct({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  if (/^\/laptops\/[^/]+/.test(pathname)) return null;
  return <>{children}</>;
}
