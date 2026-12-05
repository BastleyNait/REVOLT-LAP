/**
 * Columns. The compact card (no specs) fits two per row on phones, halving the
 * catalogue height; the full card keeps one column so its specs stay legible.
 */
export function gridClass(dense: boolean) {
  return dense
    ? "grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 wide:grid-cols-4"
    : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 wide:grid-cols-4";
}
