/**
 * Cómo se ve la descripción en la ficha: una lista simple, sin adornos.
 *
 * Las descripciones viejas traen encabezados con 🟦 y 🔹, viñetas con emojis
 * (📦, 🚚, 💿) y un párrafo largo de "Control de calidad REVOLT". No se tocan
 * en la base: se limpian al mostrarlas. Las nuevas ya llegan en texto plano
 * (DEAL-HUNTER, sale-copy.ts) y pasan por acá sin cambios.
 */
export const QUALITY_ONE_LINE = "diagnóstico, mantenimiento y pruebas antes de publicarse.";

// Emojis y su selector de variante (🟦, 🔹, 📦, 🚚, 💿, ✅…), con el espacio que los sigue.
const EMOJI = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})\uFE0F?\s*/gu;

export function formatProductDescription(html: string | null | undefined): string | null {
  if (!html) return html ?? null;
  return (
    html
      .replace(EMOJI, "")
      // "Control de calidad REVOLT:" como título + párrafo largo → una sola línea.
      .replace(
        /<h[2-4][^>]*>\s*(?:<strong>)?\s*Control de calidad REVOLT:?\s*(?:<\/strong>)?\s*<\/h[2-4]>\s*<p>[\s\S]*?<\/p>/i,
        `<p><strong>Control de calidad REVOLT:</strong> ${QUALITY_ONE_LINE}</p>`,
      )
      // Las viñetas viejas empezaban con "* " dentro del <li>.
      .replace(/(<li>\s*(?:<p>)?\s*(?:<strong>)?)\s*\*\s+/g, "$1")
  );
}
