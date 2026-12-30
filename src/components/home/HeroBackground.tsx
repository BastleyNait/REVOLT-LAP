import { LOGO_MARK } from "@/lib/envios/logo";

/**
 * Hero background: the REVOLT bolt, big and soft, behind the featured laptop.
 * Transparent, so the page aurora runs through hero and catalogue without a
 * seam. Static SVG (no blur filter); it only drifts with the scroll (--p).
 */
export function HeroBackground() {
  return (
    <div aria-hidden className="hm-bolt">
      <div className="hm-bolt__glow" />
      <svg viewBox={`0 0 ${LOGO_MARK.width} ${LOGO_MARK.height}`}>
        <defs>
          <linearGradient id="hb-bolt" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#0f8f68" stopOpacity="0" />
            <stop offset="1" stopColor="#1fd197" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path d={LOGO_MARK.d} fill="url(#hb-bolt)" />
      </svg>
    </div>
  );
}
